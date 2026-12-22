/**
 * Linux 宿主弹性遥测采集器。
 *
 * 设计要点：
 * - 面向 Linux 容器宿主，直读 /proc 与 /sys（纯 fs/promises + statfs + os），不 fork `df` / `top` / `sensors`。
 * - 保留 Linux 沙箱/硬化环境（如 systemd `ProcSubset=pid`）下的内核兜底链：
 *   CPU（/proc/stat → cgroup v2 cpu.stat）、内存（/proc/meminfo → NUMA sysfs）、温度（hwmon → thermal_zone）。
 * - 所有时间间隔、缓存 TTL、强刷节流与挂起冷却走单调时钟（performance.now），不受 NTP 校时影响。
 * - 防 D 状态卡死：statfs 与 hwmon 均带超时、在途去重与冷却窗口，避免卡住的 NFS/FUSE 挂载拖死面板。
 * - 网卡只采 sysfs 速率与错包/丢包汇总，完整地址/MAC/邻居/NM 配置由 lib/net.js 独立负责，避免重复采集。
 */

import * as fsp from 'node:fs/promises'
import * as os from 'node:os'
import { posix, win32 } from 'node:path'
import { performance } from 'node:perf_hooks'

import {
  CONTAINER_OR_VIRTUAL_IFACE_PATTERN,
  MAX_BLOCK_DEVICES,
  MIN_SAMPLE_DELTA_MS,
  SAFE_INTERFACE_NAME_PATTERN,
  clampPercent,
  computeCgroupCpuDelta,
  computeCpuDelta,
  computeDiskIoDelta,
  computeNetworkRateDelta,
  detectRuntimeEnvironment,
  formatHardwareModel,
  normalizeThermalReadings,
  parseCgroupCpuMax,
  parseCgroupCpuStat,
  parseCgroupMemoryEvents,
  parseCgroupMemoryMax,
  parseConntrackUsage,
  parseCpuListCount,
  parseLoadavg,
  parseNumaNodeMeminfo,
  parseOsRelease,
  parseProcDiskstats,
  parseProcFileNr,
  parseProcMeminfo,
  parseProcSelfCgroupV2Path,
  parseProcStat,
  parseProcUptime,
  parsePsiFile,
  parseStrictNumber,
  planDiskMountsFromMountinfo,
  planDiskMountsFromMounts,
  resolveEffectiveCgroupLimits,
  selectBoundedInterfaceNames,
  summarizeNetworkRates,
} from './parsers.js'

const DEFAULT_CACHE_TTL_MS = 1_500
const DEFAULT_MIN_FORCE_REFRESH_MS = 500
const STALE_BASELINE_MS = 5 * 60 * 1000
const DEFAULT_IO_TIMEOUT_MS = 2_000
const DEFAULT_HUNG_COOLDOWN_MS = 60_000
const MAX_DISK_MOUNTS = 24
const MIN_PLAUSIBLE_CPU_MHZ = 100
const MAX_PLAUSIBLE_LINK_MBPS = 1_000_000
const IFF_UP = 0x1
const IFF_LOOPBACK = 0x8
const ARPHRD_LOOPBACK = 772
/** Linux include/uapi/linux/if_arp.h 中的三层隧道/点对点 ARPHRD 类型（WireGuard/TUN=65534、PPP=512、IPIP/SIT/GRE 等）。 */
const TUNNEL_ARPHRD_TYPES = new Set([512, 768, 769, 776, 778, 823, 65534])
const DEVICE_MAPPER_PATTERN = /^dm-\d+$/

function compareNumeric(left, right) {
  return String(left).localeCompare(String(right), undefined, { numeric: true })
}

function compareDiskIoRows(left, right) {
  const leftIsDm = DEVICE_MAPPER_PATTERN.test(left.name) ? 1 : 0
  const rightIsDm = DEVICE_MAPPER_PATTERN.test(right.name) ? 1 : 0
  if (leftIsDm !== rightIsDm) return leftIsDm - rightIsDm

  const leftThroughput = (left.readBytesPerSec ?? 0) + (left.writeBytesPerSec ?? 0)
  const rightThroughput = (right.readBytesPerSec ?? 0) + (right.writeBytesPerSec ?? 0)
  if (leftThroughput !== rightThroughput) return rightThroughput - leftThroughput

  const leftBusy = left.busyPercent ?? 0
  const rightBusy = right.busyPercent ?? 0
  if (leftBusy !== rightBusy) return rightBusy - leftBusy

  if (left.inFlight !== right.inFlight) return right.inFlight - left.inFlight

  const leftOps = left.readsCompleted + left.writesCompleted
  const rightOps = right.readsCompleted + right.writesCompleted
  if (leftOps !== rightOps) return rightOps - leftOps

  return compareNumeric(left.name, right.name)
}

function tryOr(fn, fallback) {
  try {
    return fn()
  } catch {
    return fallback
  }
}

async function withTimeout(promise, timeoutMs, fallback) {
  let timer = null
  const raceTimeout = new Promise((resolveTimeout) => {
    timer = setTimeout(() => resolveTimeout(fallback), timeoutMs)
    if (typeof timer.unref === 'function') timer.unref()
  })
  try {
    return await Promise.race([promise, raceTimeout])
  } finally {
    if (timer !== null) clearTimeout(timer)
  }
}

/**
 * 创建宿主遥测采集器实例（一个进程共享一份，保存单调基线与缓存）。
 */
export function createHostTelemetryCollector({
  configStore = null,
  metrics = null,
  dataPaths = null,
  cacheTtlMs = DEFAULT_CACHE_TTL_MS,
  minForceRefreshMs = DEFAULT_MIN_FORCE_REFRESH_MS,
  ioTimeoutMs = DEFAULT_IO_TIMEOUT_MS,
  hungCooldownMs = DEFAULT_HUNG_COOLDOWN_MS,
  nowMono = () => performance.now(),
  nowWall = () => Date.now(),
  rootDir = '',
  fsImpl = fsp,
  osImpl = os,
  processImpl = process,
} = {}) {
  let staticHostMeta = null
  let staticCpuMeta = null
  let cachedSnapshot = null
  let snapshotInFlight = null

  let cpuBaseline = null
  let lastCpuDelta = null
  const prevNetSamples = new Map()
  const prevDiskSamples = new Map()
  const isWindowsPlatform = processImpl.platform === 'win32'

  // 测试和跨系统场景里传入的可能是另一套平台的路径。判断路径风格，
  // 不要把 POSIX 绝对路径交给 win32 的 resolve 变成 C:\opt\...。
  function pathModuleFor(targetPath) {
    const value = String(targetPath ?? '')
    if (/^[A-Za-z]:[\\/]/.test(value) || value.startsWith('\\\\')) return win32
    if (value.startsWith('/')) return posix
    return isWindowsPlatform ? win32 : posix
  }

  function resolveHostPath(targetPath) {
    return pathModuleFor(targetPath).resolve(String(targetPath))
  }

  function joinHostPath(base, ...rest) {
    return pathModuleFor(base).join(String(base), ...rest)
  }

  // 防挂起状态：超时仍卡在 libuv 线程池的 statfs / hwmon 进入冷却，避免堆积阻塞调用
  const inFlightStatFs = new Set()
  const hungMountsUntilMs = new Map()
  let thermalsInFlight = false
  let hungThermalsUntilMs = 0

  function kpath(relativePath) {
    return rootDir ? posix.join(rootDir, relativePath) : relativePath
  }

  async function readText(filePath) {
    try {
      return await fsImpl.readFile(filePath, 'utf8')
    } catch {
      return null
    }
  }

  async function pathExists(filePath) {
    try {
      await fsImpl.access(filePath)
      return true
    } catch {
      return false
    }
  }

  async function listDir(dirPath) {
    try {
      const entries = await fsImpl.readdir(dirPath)
      return Array.isArray(entries) ? entries.map(String) : []
    } catch {
      return []
    }
  }

  /* ── 静态宿主与 CPU 描述（只探一次） ── */

  async function readStaticHostMeta() {
    if (staticHostMeta) return staticHostMeta
    if (isWindowsPlatform) {
      const release = tryOr(() => osImpl.release(), '')
      staticHostMeta = {
        osPrettyName: tryOr(() => osImpl.version(), '') || `${tryOr(() => osImpl.type(), 'Windows')} ${release}`.trim(),
        machineModel: null,
        environment: 'host',
        timezone: tryOr(() => new Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', 'UTC'),
      }
      return staticHostMeta
    }
    const [osReleaseRaw, hasDockerEnv, hasPodmanEnv, cgroupText, dmiVendor, dmiProduct, deviceTreeModel] = await Promise.all([
      readText(kpath('/etc/os-release')),
      pathExists(kpath('/.dockerenv')),
      pathExists(kpath('/run/.containerenv')),
      readText(kpath('/proc/self/cgroup')),
      readText(kpath('/sys/class/dmi/id/sys_vendor')),
      readText(kpath('/sys/class/dmi/id/product_name')),
      readText(kpath('/sys/firmware/devicetree/base/model')),
    ])

    const release = osReleaseRaw ? parseOsRelease(osReleaseRaw) : null
    const osPrettyName = release?.prettyName
      || (release?.name && release?.version ? `${release.name} ${release.version}` : release?.name)
      || `${tryOr(() => osImpl.type(), 'Linux')} ${tryOr(() => osImpl.release(), '')}`.trim()

    staticHostMeta = {
      osPrettyName,
      machineModel: formatHardwareModel({
        sysVendor: dmiVendor,
        productName: dmiProduct,
        deviceTreeModel,
      }),
      environment: detectRuntimeEnvironment({
        hasDockerEnv,
        hasPodmanEnv,
        cgroupText,
        hasSystemdInvocation: Boolean(processImpl.env?.INVOCATION_ID),
      }),
      timezone: tryOr(() => new Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', 'UTC'),
    }
    return staticHostMeta
  }

  async function readCpufreqStats() {
    const cpufreqRoot = kpath('/sys/devices/system/cpu/cpufreq')
    const policies = (await listDir(cpufreqRoot))
      .filter(name => /^policy\d+$/.test(name))
      .sort(compareNumeric)

    const dirs = policies.length > 0
      ? policies.map(name => posix.join(cpufreqRoot, name))
      : [kpath('/sys/devices/system/cpu/cpu0/cpufreq')]

    const readings = await Promise.all(dirs.map(async (dir) => {
      const [maxRaw, scaleMaxRaw, curRaw, govRaw] = await Promise.all([
        readText(posix.join(dir, 'cpuinfo_max_freq')),
        readText(posix.join(dir, 'scaling_max_freq')),
        readText(posix.join(dir, 'scaling_cur_freq')),
        readText(posix.join(dir, 'scaling_governor')),
      ])
      const maxKhz = parseStrictNumber(maxRaw) ?? parseStrictNumber(scaleMaxRaw)
      const curKhz = parseStrictNumber(curRaw)
      return {
        maxKhz: maxKhz !== null && maxKhz >= MIN_PLAUSIBLE_CPU_MHZ * 1000 ? maxKhz : null,
        curKhz: curKhz !== null && curKhz >= MIN_PLAUSIBLE_CPU_MHZ * 1000 ? curKhz : null,
        governor: govRaw ? govRaw.trim() || null : null,
      }
    }))

    let maxKhz = null
    let curSum = 0
    let curCount = 0
    let governor = null
    for (const item of readings) {
      if (item.maxKhz !== null && (maxKhz === null || item.maxKhz > maxKhz)) maxKhz = item.maxKhz
      if (item.curKhz !== null) {
        curSum += item.curKhz
        curCount += 1
      }
      if (!governor && item.governor) governor = item.governor
    }
    return {
      maxSpeedMhz: maxKhz !== null ? Math.round(maxKhz / 1000) : null,
      curSpeedMhz: curCount > 0 ? Math.round((curSum / curCount) / 1000) : null,
      governor,
    }
  }

  async function readStaticCpuMeta() {
    if (staticCpuMeta) return staticCpuMeta
    const cpus = tryOr(() => osImpl.cpus(), [])
    const first = cpus[0]
    // ProcSubset=pid 下 os.cpus() 可能为空，优先从 sysfs online 核列表取真实宿主核数
    const onlineCount = cpus.length === 0 && !isWindowsPlatform
      ? parseCpuListCount(await readText(kpath('/sys/devices/system/cpu/online')))
      : null
    const logicalCores = cpus.length > 0
      ? cpus.length
      : (onlineCount ?? tryOr(() => osImpl.availableParallelism(), 1))

    const rawModel = first?.model ? String(first.model).trim().replace(/\s+/g, ' ') : ''
    const model = rawModel && rawModel.toLowerCase() !== 'unknown'
      ? rawModel
      : `${tryOr(() => osImpl.arch(), 'linux')} 处理器`

    const fallbackMhz = first && Number(first.speed) >= MIN_PLAUSIBLE_CPU_MHZ
      ? Math.round(Number(first.speed))
      : null

    staticCpuMeta = { model, logicalCores, fallbackMhz }
    return staticCpuMeta
  }

  /* ── CPU 采集（/proc/stat → cgroup v2 cpu.stat） ── */

  async function readCpuSample() {
    if (isWindowsPlatform) {
      const cpus = tryOr(() => osImpl.cpus(), [])
      if (!Array.isArray(cpus) || cpus.length === 0) return null
      const numberOrZero = value => (Number.isFinite(Number(value)) ? Number(value) : 0)
      const samples = cpus.map((cpu, index) => {
        const times = cpu && cpu.times ? cpu.times : {}
        return {
          id: index,
          user: numberOrZero(times.user),
          nice: numberOrZero(times.nice),
          system: numberOrZero(times.sys),
          idle: numberOrZero(times.idle),
          irq: numberOrZero(times.irq),
          iowait: null,
          softirq: 0,
          steal: null,
        }
      })
      const sum = (field) => samples.reduce((total, item) => total + item[field], 0)
      const aggregate = {
        id: null,
        user: sum('user'),
        nice: sum('nice'),
        system: sum('system'),
        idle: sum('idle'),
        irq: sum('irq'),
        iowait: null,
        softirq: 0,
        steal: null,
      }
      return { kind: 'os', samples, aggregate, isPerCore: true, procsRunning: null, procsBlocked: null }
    }
    const statRaw = await readText(kpath('/proc/stat'))
    if (statRaw !== null) {
      const parsed = parseProcStat(statRaw)
      if (parsed.samples.length > 0) {
        return {
          kind: 'procfs',
          samples: parsed.samples,
          aggregate: parsed.aggregate,
          isPerCore: parsed.isPerCore,
          procsRunning: parsed.procsRunning,
          procsBlocked: parsed.procsBlocked,
        }
      }
    }

    const cgroupRaw = await readText(kpath('/sys/fs/cgroup/cpu.stat'))
    const parsed = cgroupRaw !== null ? parseCgroupCpuStat(cgroupRaw) : null
    if (parsed) {
      return { kind: 'cgroup', sample: parsed, procsRunning: null, procsBlocked: null }
    }
    return null
  }

  async function collectCpu(nowMs) {
    const loadPromise = isWindowsPlatform
      ? Promise.resolve(null)
      : readText(kpath('/proc/loadavg'))
    const freqPromise = isWindowsPlatform
      ? Promise.resolve({ maxSpeedMhz: null, curSpeedMhz: null, governor: null })
      : readCpufreqStats()
    const [meta, loadRaw, freq] = await Promise.all([
      readStaticCpuMeta(),
      loadPromise,
      freqPromise,
    ])

    const elapsedMs = cpuBaseline ? nowMs - cpuBaseline.timestampMs : Infinity
    if (elapsedMs > STALE_BASELINE_MS) {
      cpuBaseline = null
      lastCpuDelta = null
    }

    let procsRunning = cpuBaseline?.procsRunning ?? null
    let procsBlocked = cpuBaseline?.procsBlocked ?? null
    let source = cpuBaseline?.kind ?? null

    if (cpuBaseline === null || elapsedMs >= MIN_SAMPLE_DELTA_MS) {
      const next = await readCpuSample()
      if (!next) {
        cpuBaseline = null
        lastCpuDelta = null
        source = null
      } else {
        procsRunning = next.procsRunning
        procsBlocked = next.procsBlocked
        source = next.kind
        if (cpuBaseline === null || cpuBaseline.kind !== next.kind) {
          // 首次建基线或数据源切换，绝不拿不同单位的计数器直接相减
          lastCpuDelta = null
          cpuBaseline = { ...next, timestampMs: nowMs }
        } else if (next.kind === 'cgroup') {
          lastCpuDelta = computeCgroupCpuDelta(cpuBaseline.sample, next.sample, elapsedMs, meta.logicalCores)
          cpuBaseline = { ...next, timestampMs: nowMs }
        } else {
          let delta = computeCpuDelta(cpuBaseline.samples, next.samples, {
            includePerCore: next.isPerCore && cpuBaseline.isPerCore,
          })
          // 两次采样间发生 CPU 核心热插拔导致逐核集合不匹配时，退回总计 cpu 行保证整体占比不断流
          if (!delta && cpuBaseline.aggregate && next.aggregate) {
            delta = computeCpuDelta([cpuBaseline.aggregate], [next.aggregate], { includePerCore: false })
          }
          lastCpuDelta = delta
          cpuBaseline = { ...next, timestampMs: nowMs }
        }
      }
    }

    let load
    if (loadRaw !== null) {
      load = parseLoadavg(loadRaw)
    } else {
      const avg = tryOr(() => osImpl.loadavg(), [0, 0, 0])
      load = {
        one: Number.isFinite(avg[0]) ? Math.round(avg[0] * 100) / 100 : 0,
        five: Number.isFinite(avg[1]) ? Math.round(avg[1] * 100) / 100 : 0,
        fifteen: Number.isFinite(avg[2]) ? Math.round(avg[2] * 100) / 100 : 0,
        running: procsRunning ?? 0,
        total: 0,
      }
    }

    return {
      model: meta.model,
      logicalCores: meta.logicalCores,
      maxSpeedMhz: freq.maxSpeedMhz ?? meta.fallbackMhz,
      curSpeedMhz: freq.curSpeedMhz,
      governor: freq.governor,
      usagePercent: lastCpuDelta?.usagePercent ?? null,
      userPercent: lastCpuDelta?.userPercent ?? null,
      systemPercent: lastCpuDelta?.systemPercent ?? null,
      iowaitPercent: lastCpuDelta?.iowaitPercent ?? null,
      stealPercent: lastCpuDelta?.stealPercent ?? null,
      perCorePercent: lastCpuDelta?.perCorePercent ?? null,
      perCoreIds: lastCpuDelta?.perCoreIds ?? null,
      source,
      load,
      procsRunning,
      procsBlocked,
    }
  }

  /* ── 内存（/proc/meminfo → NUMA sysfs → os 兜底） ── */

  async function collectMemory() {
    if (isWindowsPlatform) {
      const totalBytes = tryOr(() => osImpl.totalmem(), 0)
      const freeBytes = tryOr(() => osImpl.freemem(), 0)
      const usedBytes = Math.max(0, totalBytes - freeBytes)
      return {
        totalBytes,
        availableBytes: freeBytes,
        usedBytes,
        freeBytes,
        cachedBytes: null,
        buffersBytes: null,
        shmemBytes: null,
        slabReclaimableBytes: null,
        dirtyBytes: null,
        writebackBytes: null,
        usedPercent: totalBytes > 0 ? clampPercent((usedBytes / totalBytes) * 100) : 0,
        swapTotalBytes: 0,
        swapFreeBytes: 0,
        swapUsedBytes: 0,
        swapPercent: 0,
        source: 'os',
      }
    }
    const memRaw = await readText(kpath('/proc/meminfo'))
    if (memRaw !== null) {
      const parsed = parseProcMeminfo(memRaw)
      if (parsed) return parsed
    }

    const nodeRoot = kpath('/sys/devices/system/node')
    const nodeDirs = (await listDir(nodeRoot))
      .filter(name => /^node\d+$/.test(name))
      .sort(compareNumeric)
    if (nodeDirs.length > 0) {
      const texts = (await Promise.all(
        nodeDirs.map(dir => readText(posix.join(nodeRoot, dir, 'meminfo'))),
      )).filter(Boolean)
      const numa = parseNumaNodeMeminfo(texts)
      if (numa) return numa
    }

    const totalBytes = tryOr(() => osImpl.totalmem(), 0)
    const freeBytes = tryOr(() => osImpl.freemem(), 0)
    const usedBytes = Math.max(0, totalBytes - freeBytes)
    return {
      totalBytes,
      availableBytes: freeBytes,
      usedBytes,
      freeBytes,
      cachedBytes: null,
      buffersBytes: null,
      shmemBytes: null,
      slabReclaimableBytes: null,
      dirtyBytes: null,
      writebackBytes: null,
      usedPercent: totalBytes > 0 ? clampPercent((usedBytes / totalBytes) * 100) : 0,
      swapTotalBytes: 0,
      swapFreeBytes: 0,
      swapUsedBytes: 0,
      swapPercent: 0,
      source: 'os',
    }
  }

  /* ── PSI 压力（/proc/pressure/{cpu,memory,io}） ── */

  async function collectPressure() {
    if (isWindowsPlatform) return null
    const [cpuRaw, memRaw, ioRaw] = await Promise.all([
      readText(kpath('/proc/pressure/cpu')),
      readText(kpath('/proc/pressure/memory')),
      readText(kpath('/proc/pressure/io')),
    ])
    const cpu = cpuRaw !== null ? parsePsiFile(cpuRaw) : null
    const memory = memRaw !== null ? parsePsiFile(memRaw) : null
    const io = ioRaw !== null ? parsePsiFile(ioRaw) : null
    if (!cpu && !memory && !io) return null
    return { cpu, memory, io }
  }

  /* ── 容器宿主内核容量（conntrack / file-nr / ip_forward） ── */

  async function collectKernelCapacity() {
    if (isWindowsPlatform) return null
    const [ipForwardRaw, ctCountRaw, ctMaxRaw, fileNrRaw] = await Promise.all([
      readText(kpath('/proc/sys/net/ipv4/ip_forward')),
      readText(kpath('/proc/sys/net/netfilter/nf_conntrack_count')),
      readText(kpath('/proc/sys/net/netfilter/nf_conntrack_max')),
      readText(kpath('/proc/sys/fs/file-nr')),
    ])
    const ipForwardTrimmed = ipForwardRaw === null ? '' : ipForwardRaw.trim()
    const ipForward = ipForwardTrimmed === '1' ? true : ipForwardTrimmed === '0' ? false : null
    const conntrack = parseConntrackUsage(ctCountRaw, ctMaxRaw)
    const fileHandles = parseProcFileNr(fileNrRaw)
    if (ipForward === null && !conntrack && !fileHandles) return null
    return { ipForward, conntrack, fileHandles }
  }

  /* ── Cgroup v2 有效限额 ── */

  async function collectCgroupLimits() {
    if (isWindowsPlatform) return null
    const cgroupRaw = await readText(kpath('/proc/self/cgroup'))
    const relPath = cgroupRaw !== null ? parseProcSelfCgroupV2Path(cgroupRaw) : null
    const cgroupRoot = kpath('/sys/fs/cgroup')
    const dirs = []

    if (relPath && relPath !== '/' && !relPath.split('/').includes('..')) {
      let cursor = posix.normalize(relPath)
      while (cursor !== '/' && cursor !== '.' && cursor.startsWith('/')) {
        dirs.push(posix.join(cgroupRoot, cursor))
        const parent = posix.dirname(cursor)
        if (parent === cursor) break
        cursor = parent
      }
    }
    // CLONE_NEWCGROUP 命名空间内 /proc/self/cgroup 显示 0::/，上限在命名空间根 /sys/fs/cgroup
    dirs.push(cgroupRoot)

    const samples = await Promise.all(dirs.map(async (dir) => {
      const [memMaxRaw, cpuMaxRaw] = await Promise.all([
        readText(posix.join(dir, 'memory.max')),
        readText(posix.join(dir, 'cpu.max')),
      ])
      const memoryLimitBytes = memMaxRaw !== null ? parseCgroupMemoryMax(memMaxRaw) : null
      let memoryCurrentBytes = null
      let memoryOomKills = null
      let memoryHighEvents = null
      if (memoryLimitBytes !== null) {
        const [curRaw, eventsRaw] = await Promise.all([
          readText(posix.join(dir, 'memory.current')),
          readText(posix.join(dir, 'memory.events')),
        ])
        const cur = parseStrictNumber(curRaw)
        if (cur !== null && Number.isSafeInteger(cur) && cur >= 0) memoryCurrentBytes = cur
        const memEvents = eventsRaw !== null ? parseCgroupMemoryEvents(eventsRaw) : null
        if (memEvents) {
          memoryOomKills = memEvents.oomKill
          memoryHighEvents = memEvents.high
        }
      }
      return {
        memoryLimitBytes,
        memoryCurrentBytes,
        memoryOomKills,
        memoryHighEvents,
        cpuQuotaCores: cpuMaxRaw !== null ? parseCgroupCpuMax(cpuMaxRaw) : null,
      }
    }))
    return resolveEffectiveCgroupLimits(samples)
  }

  /* ── 磁盘挂载（mountinfo + 容器角色标注 + 防 D 状态 statfs） ── */

  async function resolveRealpathWithAncestors(targetPath, walkAncestors) {
    try {
      return { exists: true, resolved: await fsImpl.realpath(targetPath) }
    } catch (error) {
      if (!walkAncestors) return { exists: false, resolved: null }
      if (error && error.code && error.code !== 'ENOENT' && error.code !== 'ENOTDIR') {
        return { exists: false, resolved: targetPath }
      }
      const pathApi = pathModuleFor(targetPath)
      const tail = []
      let cursor = targetPath
      while (true) {
        const parent = pathApi.dirname(cursor)
        if (!parent || parent === cursor) return { exists: false, resolved: targetPath }
        const segment = pathApi.basename(cursor)
        if (segment) tail.unshift(segment)
        cursor = parent
        try {
          const resolvedParent = await fsImpl.realpath(cursor)
          return { exists: false, resolved: pathModuleFor(resolvedParent).join(resolvedParent, ...tail) }
        } catch (parentErr) {
          if (parentErr && parentErr.code && parentErr.code !== 'ENOENT' && parentErr.code !== 'ENOTDIR') {
            return { exists: false, resolved: targetPath }
          }
        }
      }
    }
  }

  async function buildContainerRolePaths() {
    const config = configStore && typeof configStore.get === 'function' ? configStore.get() : null
    const candidates = []
    if (dataPaths?.dir) candidates.push({ path: resolveHostPath(dataPaths.dir), role: '数据目录', mustExist: false })
    if (config?.compose?.root) candidates.push({ path: resolveHostPath(config.compose.root), role: 'Compose', mustExist: false })
    if (config?.backupPolicy?.dir) candidates.push({ path: resolveHostPath(config.backupPolicy.dir), role: 'LXC 备份', mustExist: false })

    // 仅在宿主实际存在这些容器目录时标注角色，不误报未部署路径
    const home = tryOr(() => osImpl.homedir(), '')
    if (isWindowsPlatform) {
      if (home) {
        candidates.push({ path: joinHostPath(home, 'AppData', 'Local', 'containers', 'storage'), role: 'Podman 存储', mustExist: true })
        candidates.push({ path: joinHostPath(home, '.local', 'share', 'containers', 'storage'), role: 'Podman 存储', mustExist: true })
      }
    } else {
      if (home) candidates.push({ path: joinHostPath(home, '.local', 'share', 'containers', 'storage'), role: 'Podman 存储', mustExist: true })
      candidates.push({ path: '/var/lib/containers/storage', role: 'Podman 存储', mustExist: true })
      candidates.push({ path: '/var/lib/lxc', role: 'LXC 存储', mustExist: true })
      candidates.push({ path: '/opt/dsh-container', role: '容器数据', mustExist: true })
    }

    // 同一次采集内对同一路径的并发 realpath 去重，并按 mustExist 合并结果
    const sharedByPath = new Map()
    const resolveShared = (targetPath, mustExist) => {
      const wantAncestors = !mustExist
      let entry = sharedByPath.get(targetPath)
      if (!entry || (wantAncestors && !entry.walkAncestors)) {
        const pending = withTimeout(
          resolveRealpathWithAncestors(targetPath, wantAncestors).catch(() => ({ exists: false, resolved: null })),
          ioTimeoutMs,
          { exists: false, resolved: null },
        )
        entry = { walkAncestors: wantAncestors, pending }
        sharedByPath.set(targetPath, entry)
      }
      return entry.pending.then((res) => (mustExist ? (res.exists ? res.resolved : null) : (res.resolved ?? targetPath)))
    }

    const resolved = await Promise.all(candidates.map(async (entry) => {
      const real = await resolveShared(entry.path, entry.mustExist)
      return real ? { path: real, role: entry.role } : null
    }))
    return resolved.filter(Boolean)
  }

  async function safeStatFs(mount, nowMs) {
    const { mountPoint, device, fsType, roles } = mount
    if (typeof fsImpl.statfs !== 'function') return null
    if (inFlightStatFs.has(mountPoint)) return null
    const blockedUntil = hungMountsUntilMs.get(mountPoint)
    if (blockedUntil !== undefined && blockedUntil > nowMs) return null

    inFlightStatFs.add(mountPoint)
    const pending = fsImpl.statfs(mountPoint)
      .then((stat) => {
        const bsize = Number(stat.bsize)
        const blocks = Number(stat.blocks)
        const bfree = Number(stat.bfree)
        const bavail = Number(stat.bavail)
        if (
          !Number.isFinite(bsize) || bsize <= 0
          || !Number.isFinite(blocks) || blocks <= 0
          || !Number.isFinite(bfree) || bfree < 0
          || !Number.isFinite(bavail) || bavail < 0
        ) {
          return null
        }
        const totalBytes = blocks * bsize
        const usedBytes = Math.max(0, totalBytes - bfree * bsize)
        const availableBytes = Math.max(0, bavail * bsize)
        // 与 POSIX/GNU df 口径一致：分母采用非 root 可用总容量（已用 + 可用），避免 ext4 5% 保留块把非 root 已满算成 95%
        const nonRootTotalBytes = usedBytes + availableBytes
        return {
          mountPoint,
          device: device || null,
          fsType: fsType || null,
          totalBytes,
          usedBytes,
          availableBytes,
          usedPercent: nonRootTotalBytes > 0 ? clampPercent((usedBytes / nonRootTotalBytes) * 100) : 0,
          roles: Array.isArray(roles) ? roles : [],
        }
      })
      .catch(() => null)
      .finally(() => { inFlightStatFs.delete(mountPoint) })

    const result = await withTimeout(pending, ioTimeoutMs, '__timeout__')
    if (result === '__timeout__') {
      hungMountsUntilMs.set(mountPoint, nowMono() + hungCooldownMs)
      return null
    }
    hungMountsUntilMs.delete(mountPoint)
    return result
  }

  async function collectDisks(nowMs) {
    for (const [key, until] of hungMountsUntilMs) {
      if (until <= nowMs && !inFlightStatFs.has(key)) hungMountsUntilMs.delete(key)
    }

    const rolePaths = await buildContainerRolePaths()
    if (isWindowsPlatform) {
      const drives = []
      for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
        const root = `${letter}:\\`
        const roles = rolePaths
          .filter((entry) => {
            try {
              const rel = win32.relative(root, entry.path)
              return rel === '' || (!rel.startsWith('..') && !win32.isAbsolute(rel))
            } catch {
              return false
            }
          })
          .map(entry => entry.role)
        const stat = await safeStatFs({ mountPoint: root, device: null, fsType: null, roles }, nowMs)
        if (stat) drives.push(stat)
      }
      return drives
    }
    let planned = []
    const mountinfo = await readText(kpath('/proc/self/mountinfo'))
    if (mountinfo !== null) planned = planDiskMountsFromMountinfo(mountinfo, rolePaths)
    if (planned.length === 0) {
      const mounts = await readText(kpath('/proc/self/mounts'))
      if (mounts !== null) planned = planDiskMountsFromMounts(mounts, rolePaths)
    }

    if (planned.length > 0) {
      const stats = await Promise.all(
        planned.slice(0, MAX_DISK_MOUNTS).map(mount => safeStatFs(mount, nowMs)),
      )
      return stats.filter(Boolean)
    }

    const rootStat = await safeStatFs({ mountPoint: '/', device: null, fsType: null, roles: [] }, nowMs)
    return rootStat ? [rootStat] : []
  }

  /* ── 块设备磁盘 I/O（/proc/diskstats） ── */

  async function collectDiskIo(nowMs) {
    if (isWindowsPlatform) return []
    const raw = await readText(kpath('/proc/diskstats'))
    if (raw === null) return []
    const current = parseProcDiskstats(raw)
    const activeNames = new Set()
    const rows = []

    for (const dev of current) {
      // 过滤自开机以来从未有过读写的空占位块设备（如空闲 dm- / sd*）
      if (dev.readsCompleted === 0 && dev.writesCompleted === 0 && dev.inFlight === 0) continue
      activeNames.add(dev.name)

      const prev = prevDiskSamples.get(dev.name)
      const elapsedMs = prev ? nowMs - prev.timestampMs : Infinity
      let rates = { readBytesPerSec: null, writeBytesPerSec: null, readIops: null, writeIops: null, busyPercent: null }

      if (!prev || elapsedMs > STALE_BASELINE_MS) {
        prevDiskSamples.set(dev.name, { sample: dev, timestampMs: nowMs, rates })
      } else if (elapsedMs < MIN_SAMPLE_DELTA_MS) {
        rates = prev.rates
      } else {
        rates = computeDiskIoDelta(prev.sample, dev, elapsedMs)
        prevDiskSamples.set(dev.name, { sample: dev, timestampMs: nowMs, rates })
      }

      rows.push({
        name: dev.name,
        ...rates,
        inFlight: dev.inFlight,
        readsCompleted: dev.readsCompleted,
        writesCompleted: dev.writesCompleted,
      })
    }

    for (const name of prevDiskSamples.keys()) {
      if (!activeNames.has(name)) prevDiskSamples.delete(name)
    }
    rows.sort(compareDiskIoRows)
    return rows.slice(0, MAX_BLOCK_DEVICES)
  }

  /* ── 网卡吞吐与健康（纯 /sys/class/net/*，与 lib/net.js 接口配置分工） ── */

  async function readNetSysfs(name, skipHardwareProbe) {
    const base = kpath(posix.join('/sys/class/net', name))
    const [operRaw, flagsRaw, typeRaw, speedRaw, rxRaw, txRaw, rxErrRaw, txErrRaw, rxDropRaw, txDropRaw, dirEntries] = await Promise.all([
      readText(posix.join(base, 'operstate')),
      readText(posix.join(base, 'flags')),
      readText(posix.join(base, 'type')),
      skipHardwareProbe ? Promise.resolve(null) : readText(posix.join(base, 'speed')),
      readText(posix.join(base, 'statistics/rx_bytes')),
      readText(posix.join(base, 'statistics/tx_bytes')),
      readText(posix.join(base, 'statistics/rx_errors')),
      readText(posix.join(base, 'statistics/tx_errors')),
      readText(posix.join(base, 'statistics/rx_dropped')),
      readText(posix.join(base, 'statistics/tx_dropped')),
      skipHardwareProbe ? Promise.resolve([]) : listDir(base),
    ])
    const operState = operRaw ? operRaw.trim().toLowerCase() || null : null
    const flagsNum = flagsRaw ? Number.parseInt(flagsRaw.trim(), 16) : NaN
    const flags = Number.isFinite(flagsNum) && flagsNum >= 0 ? flagsNum : null
    const typeNum = parseStrictNumber(typeRaw)
    const internal = name === 'lo'
      || (flags !== null && (flags & IFF_LOOPBACK) !== 0)
      || typeNum === ARPHRD_LOOPBACK

    // 按 Linux sysfs-class-net ABI 判定拓扑：硬件/半虚拟化网卡带 device，堆叠口带 lower_*，空桥/空聚合/TAP 带 bridge/bonding/tun_flags，纯软件三层隧道无 device 且为隧道 ARPHRD
    const hasDir = !skipHardwareProbe && dirEntries.length > 0
    const hasDevice = hasDir && dirEntries.includes('device')
    const hasLower = hasDir && dirEntries.some(entry => entry.startsWith('lower_'))
    const isSysfsOverlay = hasDir && (
      dirEntries.includes('bridge')
      || dirEntries.includes('bonding')
      || dirEntries.includes('tun_flags')
    )
    const isTunnelArpType = typeNum !== null && TUNNEL_ARPHRD_TYPES.has(typeNum)
    const physical = skipHardwareProbe || internal
      ? false
      : hasDir
        ? (hasDevice && !hasLower && !isSysfsOverlay)
        : null
    const stacked = !internal && hasDir && (hasLower || (!hasDevice && (isTunnelArpType || isSysfsOverlay)))

    // 按 Documentation/ABI/testing/sysfs-class-net：WireGuard / TUN / lo 的 operstate 为 unknown，需以 IFF_UP 判活
    let linkUp = null
    if (operState === 'up') {
      linkUp = true
    } else if (operState === 'down' || operState === 'dormant' || operState === 'lowerlayerdown' || operState === 'notpresent') {
      linkUp = false
    } else if (flags !== null) {
      linkUp = (flags & IFF_UP) !== 0
    }

    const speedNum = parseStrictNumber(speedRaw)
    const speedMbps = speedNum !== null && speedNum > 0 && speedNum <= MAX_PLAUSIBLE_LINK_MBPS
      ? Math.round(speedNum)
      : null
    const rxBytes = parseStrictNumber(rxRaw)
    const txBytes = parseStrictNumber(txRaw)
    return {
      internal,
      physical,
      stacked,
      operState,
      linkUp,
      speedMbps,
      rxBytes: rxBytes !== null && rxBytes >= 0 ? rxBytes : null,
      txBytes: txBytes !== null && txBytes >= 0 ? txBytes : null,
      rxErrors: parseStrictNumber(rxErrRaw) ?? 0,
      txErrors: parseStrictNumber(txErrRaw) ?? 0,
      rxDropped: parseStrictNumber(rxDropRaw) ?? 0,
      txDropped: parseStrictNumber(txDropRaw) ?? 0,
    }
  }

  async function collectNetwork(nowMs) {
    if (isWindowsPlatform) {
      const interfaces = tryOr(() => osImpl.networkInterfaces(), {}) || {}
      const names = selectBoundedInterfaceNames(
        Object.keys(interfaces),
        name => name === 'lo'
          || /^loopback/i.test(name)
          || (Array.isArray(interfaces[name]) && interfaces[name].some(item => item && item.internal)),
      )
      return names.map((name) => {
        const addresses = Array.isArray(interfaces[name]) ? interfaces[name] : []
        return {
          name,
          internal: addresses.some(item => item && item.internal) || /^loopback/i.test(name),
          virtual: CONTAINER_OR_VIRTUAL_IFACE_PATTERN.test(name) || /vethernet|wsl|hyper-v/i.test(name),
          physical: /vethernet|wsl|hyper-v|docker|veth|tun|tap|bridge|loopback/i.test(name) ? false : null,
          stacked: null,
          operState: null,
          linkUp: addresses.length > 0 ? true : null,
          speedMbps: null,
          rxBytes: null,
          txBytes: null,
          rxBytesPerSec: null,
          txBytesPerSec: null,
          rxErrors: null,
          txErrors: null,
          rxDropped: null,
          txDropped: null,
        }
      }).sort((left, right) => left.name.localeCompare(right.name))
    }
    const sysfsNames = (await listDir(kpath('/sys/class/net')))
      .filter(name => SAFE_INTERFACE_NAME_PATTERN.test(name))
    const fallbackNames = sysfsNames.length > 0
      ? sysfsNames
      : Object.keys(tryOr(() => osImpl.networkInterfaces(), {}) || {})
    const bounded = selectBoundedInterfaceNames(fallbackNames, name => name === 'lo')

    const activeNames = new Set(bounded)
    const rows = await Promise.all(bounded.map(async (name) => {
      const isVirtual = CONTAINER_OR_VIRTUAL_IFACE_PATTERN.test(name)
      const metricsRow = await readNetSysfs(name, name === 'lo' || isVirtual)
      let rxBytesPerSec = null
      let txBytesPerSec = null

      if (metricsRow.rxBytes !== null && metricsRow.txBytes !== null) {
        const prev = prevNetSamples.get(name)
        const elapsedMs = prev ? nowMs - prev.timestampMs : Infinity
        if (!prev || elapsedMs > STALE_BASELINE_MS) {
          prevNetSamples.set(name, {
            rxBytes: metricsRow.rxBytes,
            txBytes: metricsRow.txBytes,
            timestampMs: nowMs,
            rxBytesPerSec: null,
            txBytesPerSec: null,
          })
        } else if (elapsedMs < MIN_SAMPLE_DELTA_MS) {
          rxBytesPerSec = prev.rxBytesPerSec
          txBytesPerSec = prev.txBytesPerSec
        } else {
          const rate = computeNetworkRateDelta(prev, {
            rxBytes: metricsRow.rxBytes,
            txBytes: metricsRow.txBytes,
            timestampMs: nowMs,
          })
          rxBytesPerSec = rate.rxBytesPerSec
          txBytesPerSec = rate.txBytesPerSec
          prevNetSamples.set(name, {
            rxBytes: metricsRow.rxBytes,
            txBytes: metricsRow.txBytes,
            timestampMs: nowMs,
            ...rate,
          })
        }
      }

      return {
        name,
        internal: metricsRow.internal,
        virtual: isVirtual,
        physical: metricsRow.physical,
        stacked: metricsRow.stacked,
        operState: metricsRow.operState,
        linkUp: metricsRow.linkUp,
        speedMbps: metricsRow.speedMbps,
        rxBytes: metricsRow.rxBytes,
        txBytes: metricsRow.txBytes,
        rxBytesPerSec,
        txBytesPerSec,
        rxErrors: metricsRow.rxErrors,
        txErrors: metricsRow.txErrors,
        rxDropped: metricsRow.rxDropped,
        txDropped: metricsRow.txDropped,
      }
    }))

    for (const stale of prevNetSamples.keys()) {
      if (!activeNames.has(stale)) prevNetSamples.delete(stale)
    }

    return rows.sort((left, right) => {
      const isUp = item => item.linkUp === true || item.operState === 'up'
      const rank = item => (item.internal ? 3 : item.virtual ? 2 : isUp(item) ? 0 : 1)
      const diff = rank(left) - rank(right)
      return diff !== 0 ? diff : left.name.localeCompare(right.name)
    })
  }

  /* ── 硬件温度（hwmon → thermal_zone，带超时冷却） ── */

  async function readLinuxThermalsRaw() {
    const hwmonRoot = kpath('/sys/class/hwmon')
    const hwmonDirs = (await listDir(hwmonRoot)).sort(compareNumeric)
    const rawReadings = []

    const hwmonGroups = await Promise.all(hwmonDirs.map(async (dirName) => {
      const dirPath = posix.join(hwmonRoot, dirName)
      const [chipRaw, entries] = await Promise.all([
        readText(posix.join(dirPath, 'name')),
        listDir(dirPath),
      ])
      const chip = chipRaw ? chipRaw.trim() || dirName : dirName
      const entrySet = new Set(entries)
      const inputs = entries.filter(name => /^temp\d+_input$/.test(name)).sort(compareNumeric)

      return Promise.all(inputs.map(async (inputFile) => {
        const enableFile = inputFile.replace(/_input$/, '_enable')
        const faultFile = inputFile.replace(/_input$/, '_fault')
        const [enableRaw, faultRaw] = await Promise.all([
          entrySet.has(enableFile) ? readText(posix.join(dirPath, enableFile)) : Promise.resolve(null),
          entrySet.has(faultFile) ? readText(posix.join(dirPath, faultFile)) : Promise.resolve(null),
        ])
        // 按 Documentation/hwmon/sysfs-interface.rst 跳过禁用或故障通道
        if (enableRaw !== null && enableRaw.trim() === '0') return null
        if (faultRaw !== null && faultRaw.trim() === '1') return null

        const labelFile = inputFile.replace(/_input$/, '_label')
        const maxFile = inputFile.replace(/_input$/, '_max')
        const critFile = inputFile.replace(/_input$/, '_crit')
        const [tempRaw, labelRaw, maxRaw, critRaw] = await Promise.all([
          readText(posix.join(dirPath, inputFile)),
          entrySet.has(labelFile) ? readText(posix.join(dirPath, labelFile)) : Promise.resolve(null),
          entrySet.has(maxFile) ? readText(posix.join(dirPath, maxFile)) : Promise.resolve(null),
          entrySet.has(critFile) ? readText(posix.join(dirPath, critFile)) : Promise.resolve(null),
        ])
        const milliCelsius = parseStrictNumber(tempRaw)
        if (milliCelsius === null) return null
        const sensorLabel = labelRaw ? labelRaw.trim() : ''
        return {
          label: sensorLabel ? `${chip} · ${sensorLabel}` : chip,
          milliCelsius,
          maxMilliCelsius: parseStrictNumber(maxRaw),
          critMilliCelsius: parseStrictNumber(critRaw),
        }
      }))
    }))

    for (const group of hwmonGroups) {
      for (const item of group) {
        if (item) rawReadings.push(item)
      }
    }

    const fromHwmon = normalizeThermalReadings(rawReadings)
    if (fromHwmon.length > 0) return fromHwmon

    // 兜底：/sys/class/thermal/thermal_zone*
    const thermalRoot = kpath('/sys/class/thermal')
    const zones = (await listDir(thermalRoot))
      .filter(name => /^thermal_zone\d+$/.test(name))
      .sort(compareNumeric)
    const zoneReadings = await Promise.all(zones.map(async (zone) => {
      const zonePath = posix.join(thermalRoot, zone)
      const [modeRaw, typeRaw, tempRaw] = await Promise.all([
        readText(posix.join(zonePath, 'mode')),
        readText(posix.join(zonePath, 'type')),
        readText(posix.join(zonePath, 'temp')),
      ])
      // 按 Documentation/driver-api/thermal/sysfs-api.rst 跳过已禁用的热区
      if (modeRaw && modeRaw.trim().toLowerCase() === 'disabled') return null
      const milliCelsius = parseStrictNumber(tempRaw)
      if (milliCelsius === null) return null
      return { label: typeRaw ? typeRaw.trim() || zone : zone, milliCelsius }
    }))
    return normalizeThermalReadings(zoneReadings.filter(Boolean))
  }

  async function collectThermals(nowMs) {
    if (isWindowsPlatform) return []
    if (thermalsInFlight || hungThermalsUntilMs > nowMs) return []
    thermalsInFlight = true
    const pending = readLinuxThermalsRaw()
      .catch(() => [])
      .finally(() => { thermalsInFlight = false })
    const result = await withTimeout(pending, ioTimeoutMs, '__timeout__')
    if (result === '__timeout__') {
      hungThermalsUntilMs = nowMono() + hungCooldownMs
      return []
    }
    hungThermalsUntilMs = 0
    return result
  }

  /* ── 完整快照汇总 ── */

  async function collectFresh() {
    const nowMs = nowMono()
    const collectedAtMs = nowWall()
    const uptimePromise = isWindowsPlatform
      ? Promise.resolve(null)
      : readText(kpath('/proc/uptime'))

    const [meta, uptimeRaw, cpu, memory, pressure, kernel, cgroup, disks, diskIo, network, thermals] = await Promise.all([
      readStaticHostMeta(),
      uptimePromise,
      collectCpu(nowMs),
      collectMemory(),
      collectPressure(),
      collectKernelCapacity(),
      collectCgroupLimits(),
      collectDisks(nowMs),
      collectDiskIo(nowMs),
      collectNetwork(nowMs),
      collectThermals(nowMs),
    ])

    const uptimeSeconds = (uptimeRaw !== null ? parseProcUptime(uptimeRaw) : null)
      ?? Math.max(0, Math.floor(tryOr(() => osImpl.uptime(), 0)))
    const procMem = tryOr(() => processImpl.memoryUsage(), { rss: 0, heapUsed: 0, heapTotal: 0 })
    const metricsInfo = metrics && typeof metrics.info === 'function' ? tryOr(() => metrics.info(), null) : null

    return {
      collectedAt: new Date(collectedAtMs).toISOString(),
      host: {
        hostname: tryOr(() => osImpl.hostname() || 'localhost', 'localhost'),
        platform: processImpl.platform,
        arch: tryOr(() => osImpl.arch(), 'unknown'),
        osPrettyName: meta.osPrettyName,
        machineModel: meta.machineModel,
        kernelRelease: tryOr(() => osImpl.release(), ''),
        kernelVersion: tryOr(() => osImpl.version(), ''),
        uptimeSeconds,
        timezone: meta.timezone,
        environment: meta.environment,
      },
      cpu,
      memory,
      pressure,
      kernel,
      cgroup,
      disks,
      diskIo,
      network,
      networkSummary: summarizeNetworkRates(network),
      thermals,
      runtime: {
        pid: processImpl.pid,
        nodeVersion: processImpl.version,
        uptimeSeconds: Math.max(0, Math.floor(tryOr(() => processImpl.uptime(), 0))),
        rssBytes: procMem.rss || 0,
        heapUsedBytes: procMem.heapUsed || 0,
        heapTotalBytes: procMem.heapTotal || 0,
        metrics: metricsInfo
          ? {
            samples: metricsInfo.samples,
            bytes: metricsInfo.bytes,
            intervalSeconds: metricsInfo.intervalSeconds,
            keepDays: metricsInfo.keepDays,
          }
          : null,
      },
    }
  }

  return {
    async collect({ force = false } = {}) {
      const nowMs = nowMono()
      if (cachedSnapshot) {
        if (!force && cachedSnapshot.expiresAtMs > nowMs) return cachedSnapshot.data
        if (force && nowMs - cachedSnapshot.collectedAtMonoMs < minForceRefreshMs) return cachedSnapshot.data
      }
      if (snapshotInFlight) return snapshotInFlight
      snapshotInFlight = collectFresh()
        .then((snapshot) => {
          const doneMono = nowMono()
          cachedSnapshot = {
            collectedAtMonoMs: doneMono,
            expiresAtMs: doneMono + cacheTtlMs,
            data: snapshot,
          }
          return snapshot
        })
        .finally(() => {
          snapshotInFlight = null
        })
      return snapshotInFlight
    },
  }
}
