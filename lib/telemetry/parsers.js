/**
 * Linux 内核遥测纯函数解析层。
 *
 * 所有解析规则均以 Linux 内核文档为依据（无外部依赖、无 I/O，单测直接喂文本）：
 * - /proc/stat、/proc/meminfo、/proc/self/mountinfo：Documentation/filesystems/proc.rst
 * - /proc/pressure/{cpu,memory,io}：Documentation/accounting/psi.rst
 * - /proc/sys/fs/file-nr、nf_conntrack：Documentation/admin-guide/sysctl/fs.rst、networking/nf_conntrack-sysctl.rst
 * - cgroup v2（cpu.stat / cpu.max / memory.max / memory.events / io.stat）：Documentation/admin-guide/cgroup-v2.rst
 * - hwmon 传感器与 thermal_zone：Documentation/hwmon/sysfs-interface.rst、Documentation/driver-api/thermal/sysfs-api.rst
 * - /proc/diskstats：Documentation/admin-guide/iostats.rst
 * - /sys/class/net/*：Documentation/ABI/testing/sysfs-class-net、sysfs-class-net-statistics
 * - cpufreq 与 CPU 拓扑：Documentation/admin-guide/pm/cpufreq.rst、Documentation/ABI/testing/sysfs-devices-system-cpu
 */

export const MIN_SAMPLE_DELTA_MS = 500
export const MAX_NETWORK_INTERFACES = 64
export const MAX_THERMAL_SENSORS = 16
export const MAX_BLOCK_DEVICES = 16

/** Linux 块层统计中扇区固定按 512 字节折算（见 block/genhd.c 与 iostats.rst）。 */
export const DISK_SECTOR_BYTES = 512

export const SAFE_INTERFACE_NAME_PATTERN = /^(?!\.\.?$)[\w.:-]+$/

/** 容器与虚拟桥接网卡前缀：在监控视图中归类为次要/容器接口，避免淹没物理主网卡。 */
export const CONTAINER_OR_VIRTUAL_IFACE_PATTERN = /^(?:veth|podman|cni-podman|docker|br-|virbr|lxcbr|cni|flannel|cali|kube|dummy|tunl|sit|ip6tnl)/i

/** 整盘块设备名（跳过分区如 nvme0n1p1 / sda1，避免同一块盘被重复加总）。 */
const WHOLE_BLOCK_DEVICE_PATTERN = /^(?:nvme\d+(?:c\d+)?n\d+|sd[a-z]+|vd[a-z]+|xvd[a-z]+|hd[a-z]+|mmcblk\d+|md\d+|dm-\d+|rbd\d+|nbd\d+|zd\d+|drbd\d+|bcache\d+|dasd[a-z]+)$/

/** 伪文件系统与非持久化挂载类型：不纳入磁盘容量视图。 */
const IGNORED_FS_TYPES = new Set([
  'autofs',
  'binfmt_misc',
  'bpf',
  'cgroup',
  'cgroup2',
  'configfs',
  'debugfs',
  'devpts',
  'devtmpfs',
  'efivarfs',
  'fuse-overlayfs',
  'fuse.doc',
  'fuse.fuse-overlayfs',
  'fuse.gvfsd-fuse',
  'fuse.lxcfs',
  'fuse.portal',
  'fuse.revokefs-fuse',
  'fusectl',
  'hugetlbfs',
  'mqueue',
  'nsfs',
  'overlay2',
  'proc',
  'pstore',
  'ramfs',
  'rootfs',
  'rpc_pipefs',
  'securityfs',
  'selinuxfs',
  'squashfs',
  'sunrpc',
  'sysfs',
  'tmpfs',
  'tracefs',
])

/** 容器运行时与内核内部挂载前缀（除根挂载 `/` 之外一律过滤）。 */
const IGNORED_MOUNT_PREFIXES = [
  '/dev',
  '/proc',
  '/run',
  '/snap',
  '/sys',
  '/var/lib/containers/storage/overlay',
  '/var/lib/containers/storage/btrfs',
  '/var/lib/docker/overlay',
]

/** 容器运行时动态子挂载（保留独立挂载在 storage 根上的真实数据盘）。 */
const IGNORED_DYNAMIC_MOUNT_PATTERN = /^(?:.*\/(?:\.local\/share\/containers|var\/lib\/containers|var\/lib\/docker)\/storage\/(?:overlay|overlay-containers|btrfs|btrfs-containers|vfs|zfs)(?:\/|$)|\/var\/lib\/docker\/(?:overlay2?|containers|plugins)(?:\/|$))/

const IGNORED_SINGLE_FILE_MOUNTS = new Set([
  '/etc/hostname',
  '/etc/hosts',
  '/etc/resolv.conf',
])

const DMI_PLACEHOLDER_VALUES = new Set([
  'default string',
  'invalid',
  'n/a',
  'none',
  'not applicable',
  'not specified',
  'oem',
  'system manufacturer',
  'system product name',
  'to be filled by o.e.m.',
  'unknown',
])

export function roundDecimal(value, digits = 1) {
  if (!Number.isFinite(value)) return 0
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

export function clampPercent(value, digits = 1) {
  if (!Number.isFinite(value)) return 0
  return roundDecimal(Math.max(0, Math.min(100, value)), digits)
}

export function parseStrictNumber(raw) {
  if (raw === null || raw === undefined) return null
  const trimmed = String(raw).trim()
  if (!trimmed) return null
  const value = Number(trimmed)
  return Number.isFinite(value) ? value : null
}

function unquoteShellValue(raw) {
  const trimmed = String(raw ?? '').trim()
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"'))
    || (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1)
  }
  return trimmed
}

function matchesMountPrefix(mountPoint, targetPath) {
  if (mountPoint === '/') return targetPath.startsWith('/')
  return targetPath === mountPoint || targetPath.startsWith(mountPoint + '/')
}

/* ───────────────────────── 宿主身份与运行环境 ───────────────────────── */

/** 解析 `/etc/os-release` 键值。 */
export function parseOsRelease(text) {
  let prettyName = null
  let name = null
  let version = null

  for (const line of String(text ?? '').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIndex = trimmed.indexOf('=')
    if (eqIndex <= 0) continue
    const key = trimmed.slice(0, eqIndex).trim()
    const value = unquoteShellValue(trimmed.slice(eqIndex + 1))
    if (!value) continue
    if (key === 'PRETTY_NAME') prettyName = value
    else if (key === 'NAME') name = value
    else if (key === 'VERSION_ID' || (key === 'VERSION' && version === null)) version = value
  }
  return { prettyName, name, version }
}

/** 清理 DMI / DeviceTree 里的空字节与 OEM 占位符，避免面板显示「To be filled by O.E.M.」。 */
function cleanHardwareLabel(raw) {
  if (!raw) return null
  const normalized = String(raw).replace(/\0/g, '').trim().replace(/\s+/g, ' ')
  if (!normalized || DMI_PLACEHOLDER_VALUES.has(normalized.toLowerCase())) return null
  return normalized
}

export function formatHardwareModel({ sysVendor, productName, deviceTreeModel } = {}) {
  const vendor = cleanHardwareLabel(sysVendor)
  const product = cleanHardwareLabel(productName)
  if (vendor && product) {
    return product.toLowerCase().startsWith(vendor.toLowerCase())
      ? product
      : `${vendor} ${product}`
  }
  if (product) return product
  return cleanHardwareLabel(deviceTreeModel) ?? vendor
}

/** 结合容器标记文件、/proc/self/cgroup 与 systemd 环境变量判断当前宿主运行环境。 */
export function detectRuntimeEnvironment({
  hasDockerEnv = false,
  hasPodmanEnv = false,
  cgroupText = null,
  hasSystemdInvocation = false,
} = {}) {
  if (hasDockerEnv) return 'docker'
  if (hasPodmanEnv) return 'podman'
  if (cgroupText) {
    const lower = String(cgroupText).toLowerCase()
    if (lower.includes('docker')) return 'docker'
    if (lower.includes('libpod') || lower.includes('podman')) return 'podman'
    if (lower.includes('kubepods') || lower.includes('containerd') || lower.includes('lxc')) return 'container'
  }
  return hasSystemdInvocation ? 'systemd' : 'host'
}

/** 解析 `/proc/uptime`（第一列为系统启动以来的秒数）。 */
export function parseProcUptime(text) {
  const firstToken = String(text ?? '').trim().split(/\s+/)[0]
  const seconds = parseStrictNumber(firstToken)
  if (seconds === null || seconds < 0) return null
  return Math.floor(seconds)
}

/* ───────────────────────── CPU 与负载 ───────────────────────── */

/** 解析 `/proc/loadavg`：1/5/15 分钟负载 + 调度队列可运行/总实体数。 */
export function parseLoadavg(text) {
  const parts = String(text ?? '').trim().split(/\s+/)
  const readNum = (index) => {
    const value = Number(parts[index])
    return Number.isFinite(value) ? value : 0
  }
  const entities = String(parts[3] ?? '').split('/')
  return {
    one: readNum(0),
    five: readNum(1),
    fifteen: readNum(2),
    running: Number(entities[0]) || 0,
    total: Number(entities[1]) || 0,
  }
}

/**
 * 解析 Linux cpulist 格式（如 `0-7`、`0-3,8-11`、`0`），
 * 来源：`/sys/devices/system/cpu/online`（Documentation/ABI/testing/sysfs-devices-system-cpu）。
 */
export function parseCpuListCount(raw) {
  const trimmed = String(raw ?? '').trim()
  if (!trimmed) return null
  let total = 0
  for (const part of trimmed.split(',')) {
    const token = part.trim()
    if (!token) return null
    const rangeMatch = /^(\d+)-(\d+)$/.exec(token)
    if (rangeMatch) {
      const start = Number(rangeMatch[1])
      const end = Number(rangeMatch[2])
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || end < start) return null
      total += end - start + 1
      continue
    }
    if (/^\d+$/.test(token)) {
      total += 1
      continue
    }
    return null
  }
  return total > 0 ? total : null
}

/**
 * 解析 `/proc/stat`（Documentation/filesystems/proc.rst §1.7）。
 * 列顺序：user nice system idle iowait irq softirq steal [guest guest_nice]。
 * 同时提取 procs_running、procs_blocked、ctxt、btime 供监控与诊断使用。
 */
export function parseProcStat(raw) {
  const perCore = []
  let aggregate = null
  let procsRunning = null
  let procsBlocked = null
  let contextSwitches = null
  let bootTimeEpochSec = null

  for (const line of String(raw ?? '').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed) continue
    const parts = trimmed.split(/\s+/)
    const label = parts[0]

    if (label === 'cpu' || /^cpu\d+$/.test(label)) {
      if (parts.length < 5) continue
      const user = Number(parts[1])
      const nice = Number(parts[2])
      const system = Number(parts[3])
      const idle = Number(parts[4])
      const iowait = parts[5] !== undefined ? Number(parts[5]) : null
      const irq = parts[6] !== undefined ? Number(parts[6]) : 0
      const softirq = parts[7] !== undefined ? Number(parts[7]) : null
      const steal = parts[8] !== undefined ? Number(parts[8]) : null

      const required = [user, nice, system, idle, irq]
      if (required.some(v => !Number.isFinite(v) || v < 0)) continue
      if (iowait !== null && (!Number.isFinite(iowait) || iowait < 0)) continue
      if (softirq !== null && (!Number.isFinite(softirq) || softirq < 0)) continue
      if (steal !== null && (!Number.isFinite(steal) || steal < 0)) continue

      const coreMatch = /^cpu(\d+)$/.exec(label)
      const sample = {
        id: coreMatch ? Number(coreMatch[1]) : null,
        user,
        nice,
        system,
        idle,
        irq,
        iowait,
        softirq,
        steal,
      }
      if (label === 'cpu') aggregate = sample
      else perCore.push(sample)
      continue
    }

    if (label === 'procs_running' && parts.length >= 2) {
      const value = parseStrictNumber(parts[1])
      if (value !== null && value >= 0) procsRunning = Math.floor(value)
    } else if (label === 'procs_blocked' && parts.length >= 2) {
      const value = parseStrictNumber(parts[1])
      if (value !== null && value >= 0) procsBlocked = Math.floor(value)
    } else if (label === 'ctxt' && parts.length >= 2) {
      const value = parseStrictNumber(parts[1])
      if (value !== null && value >= 0) contextSwitches = value
    } else if (label === 'btime' && parts.length >= 2) {
      const value = parseStrictNumber(parts[1])
      if (value !== null && value > 0) bootTimeEpochSec = Math.floor(value)
    }
  }

  const samples = perCore.length > 0 ? perCore : (aggregate ? [aggregate] : [])
  return {
    samples,
    aggregate,
    isPerCore: perCore.length > 0,
    procsRunning,
    procsBlocked,
    contextSwitches,
    bootTimeEpochSec,
  }
}

/**
 * 计算两次 `/proc/stat`（或 `os.cpus()`）采样之间的 CPU 占用率。
 *
 * 按 Documentation/filesystems/proc.rst §1.7 提醒：
 * - iowait 计数器在特定多核条件下可能短暂回退，因此各字段差值均做非负钳制；
 * - 若两次采样间发生 CPU 热插拔导致核心编号集合变化，返回 null（由采集器回退到总计行），
 *   绝不把不同核心的计数器错位相减。
 */
export function computeCpuDelta(prevSamples, nextSamples, { includePerCore = true } = {}) {
  if (!Array.isArray(prevSamples) || !Array.isArray(nextSamples)) return null
  if (prevSamples.length === 0 || prevSamples.length !== nextSamples.length) return null

  const prevHasIds = prevSamples.every(item => Number.isInteger(item?.id))
  const nextHasIds = nextSamples.every(item => Number.isInteger(item?.id))
  let prevById = null
  if (prevHasIds && nextHasIds) {
    prevById = new Map()
    for (const item of prevSamples) prevById.set(item.id, item)
    if (prevById.size !== prevSamples.length) return null
    for (const item of nextSamples) {
      if (!prevById.has(item.id)) return null
    }
  }

  const hasIowait = prevSamples[0]?.iowait !== null && prevSamples[0]?.iowait !== undefined
    && nextSamples[0]?.iowait !== null && nextSamples[0]?.iowait !== undefined
  const hasSteal = prevSamples[0]?.steal !== null && prevSamples[0]?.steal !== undefined
    && nextSamples[0]?.steal !== null && nextSamples[0]?.steal !== undefined

  let totalAll = 0
  let userAll = 0
  let systemAll = 0
  let idleAll = 0
  let iowaitAll = 0
  let stealAll = 0
  const perCorePercent = []
  const perCoreIds = []

  for (let index = 0; index < nextSamples.length; index += 1) {
    const next = nextSamples[index]
    const prev = prevById ? prevById.get(next?.id) : prevSamples[index]
    if (!prev || !next) return null

    const deltaUser = Math.max(0, next.user - prev.user) + Math.max(0, next.nice - prev.nice)
    const deltaSys = Math.max(0, next.system - prev.system)
      + Math.max(0, next.irq - prev.irq)
      + Math.max(0, (next.softirq ?? 0) - (prev.softirq ?? 0))
    const deltaIdle = Math.max(0, next.idle - prev.idle)
    const deltaIowait = Math.max(0, (next.iowait ?? 0) - (prev.iowait ?? 0))
    const deltaSteal = Math.max(0, (next.steal ?? 0) - (prev.steal ?? 0))
    const deltaBusy = deltaUser + deltaSys + deltaSteal
    const deltaTotal = deltaBusy + deltaIdle + deltaIowait

    totalAll += deltaTotal
    userAll += deltaUser
    systemAll += deltaSys
    idleAll += deltaIdle
    iowaitAll += deltaIowait
    stealAll += deltaSteal

    if (includePerCore) {
      perCorePercent.push(deltaTotal > 0 ? clampPercent((deltaBusy / deltaTotal) * 100) : 0)
      perCoreIds.push(Number.isInteger(next.id) ? next.id : index)
    }
  }

  if (totalAll <= 0) return null
  const busyAll = totalAll - idleAll - iowaitAll

  return {
    usagePercent: clampPercent((busyAll / totalAll) * 100),
    userPercent: clampPercent((userAll / totalAll) * 100),
    systemPercent: clampPercent((systemAll / totalAll) * 100),
    iowaitPercent: hasIowait ? clampPercent((iowaitAll / totalAll) * 100) : null,
    stealPercent: hasSteal ? clampPercent((stealAll / totalAll) * 100) : null,
    perCorePercent: includePerCore ? perCorePercent : null,
    perCoreIds: includePerCore ? perCoreIds : null,
  }
}

/* ───────────────────────── 内存与 NUMA 兜底 ───────────────────────── */

/**
 * 解析 `/proc/meminfo`（Documentation/filesystems/proc.rst §1.2 meminfo）。
 *
 * 依据内核文档：
 * - `Cached` 包含 tmpfs/Shmem，不能把 Shmem 算作可回收页缓存；
 * - 优先使用内核计算的 `MemAvailable`，旧内核缺失时按 `MemFree + Buffers + max(0, Cached - Shmem) + SReclaimable` 估算。
 */
export function parseProcMeminfo(raw) {
  const kb = new Map()
  for (const line of String(raw ?? '').split('\n')) {
    const match = /^([\w()]+):\s+(\d+)/.exec(line.trim())
    if (!match) continue
    const value = Number(match[2])
    if (Number.isFinite(value) && value >= 0) kb.set(match[1], value)
  }

  const totalKb = kb.get('MemTotal')
  if (totalKb === undefined || totalKb <= 0) return null

  const freeKb = kb.get('MemFree') ?? 0
  const buffersKb = kb.get('Buffers') ?? 0
  const cachedKb = kb.get('Cached') ?? 0
  const shmemKb = kb.get('Shmem') ?? 0
  const reclaimableKb = kb.get('SReclaimable') ?? 0
  const dirtyKb = kb.get('Dirty') ?? null
  const writebackKb = kb.get('Writeback') ?? null

  const reclaimableCacheKb = Math.max(0, cachedKb - shmemKb) + buffersKb + reclaimableKb
  const hasMemAvailable = kb.has('MemAvailable')
  const availableKb = hasMemAvailable
    ? kb.get('MemAvailable')
    : Math.min(totalKb, freeKb + reclaimableCacheKb)

  const totalBytes = totalKb * 1024
  const freeBytes = freeKb * 1024
  const availableBytes = Math.min(totalBytes, Math.max(0, availableKb * 1024))
  const usedBytes = Math.max(0, totalBytes - availableBytes)
  const cachedBytes = Math.min(totalBytes, reclaimableCacheKb * 1024)
  const buffersBytes = buffersKb * 1024
  const shmemBytes = shmemKb * 1024
  const slabReclaimableBytes = reclaimableKb * 1024
  const dirtyBytes = dirtyKb !== null ? dirtyKb * 1024 : null
  const writebackBytes = writebackKb !== null ? writebackKb * 1024 : null

  const swapTotalKb = kb.get('SwapTotal') ?? 0
  const swapFreeKb = kb.get('SwapFree') ?? 0
  const swapTotalBytes = swapTotalKb > 0 ? swapTotalKb * 1024 : 0
  const swapFreeBytes = swapTotalKb > 0 ? Math.min(swapTotalBytes, swapFreeKb * 1024) : 0
  const swapUsedBytes = swapTotalKb > 0 ? Math.max(0, swapTotalBytes - swapFreeBytes) : 0

  return {
    totalBytes,
    availableBytes,
    usedBytes,
    freeBytes,
    cachedBytes,
    buffersBytes,
    shmemBytes,
    slabReclaimableBytes,
    dirtyBytes,
    writebackBytes,
    usedPercent: clampPercent((usedBytes / totalBytes) * 100),
    swapTotalBytes,
    swapFreeBytes,
    swapUsedBytes,
    swapPercent: swapTotalBytes > 0 ? clampPercent((swapUsedBytes / swapTotalBytes) * 100) : 0,
    source: 'procfs',
  }
}

/**
 * NUMA sysfs 内存兜底解析（`/sys/devices/system/node/nodeN/meminfo`）。
 * 在 systemd `ProcSubset=pid` 隐藏 `/proc/meminfo` 时依然能给出真实物理内存分布。
 */
export function parseNumaNodeMeminfo(nodeTexts) {
  if (!Array.isArray(nodeTexts) || nodeTexts.length === 0) return null
  let totalKb = 0
  let freeKb = 0
  let filePagesKb = 0
  let activeFileKb = 0
  let inactiveFileKb = 0
  let hasFilePages = false
  let shmemKb = 0
  let reclaimableKb = 0
  let dirtyKb = 0
  let writebackKb = 0

  for (const text of nodeTexts) {
    for (const line of String(text ?? '').split('\n')) {
      const cleaned = line.trim().replace(/^Node\s+\d+\s+/, '')
      const match = /^([\w()]+):\s+(\d+)\s+kB/.exec(cleaned)
      if (!match) continue
      const amount = Number(match[2])
      if (!Number.isFinite(amount) || amount < 0) continue
      switch (match[1]) {
        case 'MemTotal': totalKb += amount; break
        case 'MemFree': freeKb += amount; break
        case 'FilePages': filePagesKb += amount; hasFilePages = true; break
        case 'Active(file)': activeFileKb += amount; break
        case 'Inactive(file)': inactiveFileKb += amount; break
        case 'Shmem': shmemKb += amount; break
        case 'SReclaimable': reclaimableKb += amount; break
        case 'Dirty': dirtyKb += amount; break
        case 'Writeback': writebackKb += amount; break
      }
    }
  }

  if (totalKb <= 0) return null
  // FilePages 含 Shmem，而 Active(file)+Inactive(file) 本身不含 Shmem
  const rawFileCacheKb = hasFilePages
    ? Math.max(0, filePagesKb - shmemKb)
    : activeFileKb + inactiveFileKb
  const reclaimableCacheKb = Math.max(0, rawFileCacheKb - dirtyKb - writebackKb) + reclaimableKb
  const availableKb = Math.min(totalKb, freeKb + reclaimableCacheKb)

  const totalBytes = totalKb * 1024
  const freeBytes = freeKb * 1024
  const availableBytes = Math.min(totalBytes, Math.max(0, availableKb * 1024))
  const usedBytes = Math.max(0, totalBytes - availableBytes)

  return {
    totalBytes,
    availableBytes,
    usedBytes,
    freeBytes,
    cachedBytes: Math.min(totalBytes, reclaimableCacheKb * 1024),
    buffersBytes: null,
    shmemBytes: shmemKb * 1024,
    slabReclaimableBytes: reclaimableKb * 1024,
    dirtyBytes: dirtyKb * 1024,
    writebackBytes: writebackKb * 1024,
    usedPercent: clampPercent((usedBytes / totalBytes) * 100),
    swapTotalBytes: 0,
    swapFreeBytes: 0,
    swapUsedBytes: 0,
    swapPercent: 0,
    source: 'sysfs',
  }
}

/* ───────────────────────── PSI 压力阻塞信息 ───────────────────────── */

/**
 * 解析 `/proc/pressure/{cpu,memory,io}`（Documentation/accounting/psi.rst）。
 *
 * 格式：
 *   some avg10=0.00 avg60=0.00 avg300=0.00 total=0
 *   full avg10=0.00 avg60=0.00 avg300=0.00 total=0
 * 其中 some 表示至少部分任务受阻的时间占比（%），full 表示所有非空闲任务同时受阻（系统级 cpu 的 full 按规范恒为 0/未定义）。
 */
export function parsePsiFile(raw) {
  let some = null
  let full = null

  for (const line of String(raw ?? '').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed) continue
    const parts = trimmed.split(/\s+/)
    const scope = parts[0]
    if (scope !== 'some' && scope !== 'full') continue

    const entry = { avg10: null, avg60: null, avg300: null, totalUsec: null }
    for (const token of parts.slice(1)) {
      const [key, val] = token.split('=')
      const num = parseStrictNumber(val)
      if (num === null || num < 0) continue
      if (key === 'avg10') entry.avg10 = roundDecimal(num, 2)
      else if (key === 'avg60') entry.avg60 = roundDecimal(num, 2)
      else if (key === 'avg300') entry.avg300 = roundDecimal(num, 2)
      else if (key === 'total') entry.totalUsec = Math.floor(num)
    }
    if (entry.avg10 !== null && entry.avg60 !== null && entry.avg300 !== null) {
      if (scope === 'some') some = entry
      else full = entry
    }
  }

  if (!some && !full) return null
  return { some, full }
}

/* ───────────────────────── Cgroup v2 ───────────────────────── */

/** 从 `/proc/self/cgroup` 提取 unified cgroup v2 相对路径（`0::/path`）。 */
export function parseProcSelfCgroupV2Path(raw) {
  for (const line of String(raw ?? '').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed.startsWith('0::')) continue
    const relPath = trimmed.slice(3).trim()
    if (!relPath) return '/'
    return relPath.startsWith('/') ? relPath : '/' + relPath
  }
  return null
}

/** 解析 cgroup v2 `memory.max`（字节数或 `max` 表示无上限）。 */
export function parseCgroupMemoryMax(raw) {
  const trimmed = String(raw ?? '').trim()
  if (!trimmed || trimmed === 'max') return null
  const value = Number(trimmed)
  return Number.isSafeInteger(value) && value > 0 ? value : null
}

/** 解析 cgroup v2 `cpu.max`（`$MAX $PERIOD` 折算核数，`max` 表示无上限）。 */
export function parseCgroupCpuMax(raw) {
  const parts = String(raw ?? '').trim().split(/\s+/)
  if (parts.length < 2 || !parts[0] || parts[0] === 'max') return null
  const quota = Number(parts[0])
  const period = Number(parts[1])
  if (!Number.isFinite(quota) || !Number.isFinite(period) || quota <= 0 || period <= 0) return null
  return roundDecimal(quota / period, 2)
}

/**
 * 解析 cgroup v2 `cpu.stat`（Documentation/admin-guide/cgroup-v2.rst CPU Interface Files）。
 * 必有 usage_usec / user_usec / system_usec；启用 cpu 控制器后还含 nr_periods / nr_throttled / throttled_usec。
 */
export function parseCgroupCpuStat(raw) {
  let usageUsec = null
  let userUsec = null
  let systemUsec = null
  let nrPeriods = null
  let nrThrottled = null
  let throttledUsec = null

  for (const line of String(raw ?? '').split('\n')) {
    const parts = line.trim().split(/\s+/)
    if (parts.length < 2) continue
    const value = Number(parts[1])
    if (!Number.isFinite(value) || value < 0) continue
    switch (parts[0]) {
      case 'usage_usec': usageUsec = value; break
      case 'user_usec': userUsec = value; break
      case 'system_usec': systemUsec = value; break
      case 'nr_periods': nrPeriods = value; break
      case 'nr_throttled': nrThrottled = value; break
      case 'throttled_usec': throttledUsec = value; break
    }
  }

  if (usageUsec === null) return null
  return { usageUsec, userUsec, systemUsec, nrPeriods, nrThrottled, throttledUsec }
}

/** 由两次 root cgroup `cpu.stat` 采样推导 CPU 占用率（`/proc/stat` 被隐藏时的兜底路径）。 */
export function computeCgroupCpuDelta(prev, next, elapsedMs, logicalCores) {
  if (!prev || !next || !Number.isFinite(elapsedMs) || elapsedMs < MIN_SAMPLE_DELTA_MS) return null
  if (!Number.isFinite(logicalCores) || logicalCores <= 0) return null
  const deltaUsage = next.usageUsec - prev.usageUsec
  if (deltaUsage < 0) return null
  const capacityUsec = elapsedMs * 1000 * logicalCores
  if (capacityUsec <= 0) return null

  let userPercent = null
  let systemPercent = null
  if (
    prev.userUsec !== null && next.userUsec !== null
    && prev.systemUsec !== null && next.systemUsec !== null
  ) {
    const deltaUser = next.userUsec - prev.userUsec
    const deltaSys = next.systemUsec - prev.systemUsec
    if (deltaUser >= 0 && deltaSys >= 0) {
      const sum = deltaUser + deltaSys
      const scale = sum > deltaUsage && sum > 0 ? deltaUsage / sum : 1
      userPercent = clampPercent(((deltaUser * scale) / capacityUsec) * 100)
      systemPercent = clampPercent(((deltaSys * scale) / capacityUsec) * 100)
    }
  }

  return {
    usagePercent: clampPercent((deltaUsage / capacityUsec) * 100),
    userPercent,
    systemPercent,
    iowaitPercent: null,
    stealPercent: null,
    perCorePercent: null,
  }
}

/**
 * 解析 cgroup v2 `memory.events`（Documentation/admin-guide/cgroup-v2.rst Memory Interface Files）。
 * 提取 low / high / max / oom / oom_kill / oom_group_kill 计数，供容器与服务内存压力与 OOM 排查。
 */
export function parseCgroupMemoryEvents(raw) {
  let low = 0
  let high = 0
  let max = 0
  let oom = 0
  let oomKill = 0
  let oomGroupKill = 0
  let seen = false

  for (const line of String(raw ?? '').split('\n')) {
    const parts = line.trim().split(/\s+/)
    if (parts.length < 2) continue
    const num = parseStrictNumber(parts[1])
    if (num === null || num < 0) continue
    switch (parts[0]) {
      case 'low': low = num; seen = true; break
      case 'high': high = num; seen = true; break
      case 'max': max = num; seen = true; break
      case 'oom': oom = num; seen = true; break
      case 'oom_kill': oomKill = num; seen = true; break
      case 'oom_group_kill': oomGroupKill = num; seen = true; break
    }
  }
  return seen ? { low, high, max, oom, oomKill, oomGroupKill } : null
}

/* ───────────────────────── 容器宿主内核容量指标 ───────────────────────── */

/**
 * 解析 `/proc/sys/fs/file-nr`（Documentation/admin-guide/sysctl/fs.rst）。
 * 三列依次为：已分配句柄数、空闲句柄数（内核 2.6+ 恒为 0）、系统上限。
 */
export function parseProcFileNr(raw) {
  const parts = String(raw ?? '').trim().split(/\s+/)
  if (parts.length < 3) return null
  const allocated = parseStrictNumber(parts[0])
  const max = parseStrictNumber(parts[2])
  if (allocated === null || allocated < 0 || max === null || max < 0) return null
  // Linux 5.2+ 64 位内核默认将 file-max 设为 LONG_MAX (9223372036854775807)，超安全整数视为不限
  const finiteMax = max > 0 && Number.isSafeInteger(max) ? max : null
  return {
    allocated: Math.floor(allocated),
    max: finiteMax,
    usedPercent: finiteMax ? clampPercent((allocated / finiteMax) * 100) : null,
  }
}

/**
 * 解析 netfilter 连接跟踪表水位（`/proc/sys/net/netfilter/nf_conntrack_{count,max}`）。
 * 容器 NAT / netavark / nftables 环境下，conntrack 逼近上限会直接导致静默丢包。
 */
export function parseConntrackUsage(countRaw, maxRaw) {
  const count = parseStrictNumber(countRaw)
  if (count === null || count < 0) return null
  const max = parseStrictNumber(maxRaw)
  const validMax = max !== null && max > 0 ? Math.floor(max) : null
  return {
    count: Math.floor(count),
    max: validMax,
    usedPercent: validMax ? clampPercent((count / validMax) * 100) : null,
  }
}

/** 沿祖先 cgroup 链收敛出最紧的有效上限（同时取最紧内存限制对应的 memory.current 与 memory.events）。 */
export function resolveEffectiveCgroupLimits(ancestors) {
  let memoryLimitBytes = null
  let memoryCurrentBytes = null
  let memoryOomKills = null
  let memoryHighEvents = null
  let cpuQuotaCores = null

  for (const sample of Array.isArray(ancestors) ? ancestors : []) {
    if (!sample) continue
    if (
      sample.memoryLimitBytes !== null && sample.memoryLimitBytes !== undefined
      && (memoryLimitBytes === null || sample.memoryLimitBytes < memoryLimitBytes)
    ) {
      memoryLimitBytes = sample.memoryLimitBytes
      memoryCurrentBytes = sample.memoryCurrentBytes ?? null
      memoryOomKills = sample.memoryOomKills ?? null
      memoryHighEvents = sample.memoryHighEvents ?? null
    }
    if (
      sample.cpuQuotaCores !== null && sample.cpuQuotaCores !== undefined
      && (cpuQuotaCores === null || sample.cpuQuotaCores < cpuQuotaCores)
    ) {
      cpuQuotaCores = sample.cpuQuotaCores
    }
  }

  if (memoryLimitBytes === null && cpuQuotaCores === null) return null
  return {
    memoryLimitBytes,
    memoryCurrentBytes,
    cpuQuotaCores,
    ...(memoryOomKills !== null ? { memoryOomKills } : {}),
    ...(memoryHighEvents !== null ? { memoryHighEvents } : {}),
  }
}

/* ───────────────────────── 挂载规划与容器存储角色标注 ───────────────────────── */

function unescapeMountOctal(field) {
  return String(field ?? '').replace(/\\([0-7]{3})/g, (_match, octal) =>
    String.fromCharCode(Number.parseInt(octal, 8)))
}

function shouldKeepMount(mount) {
  if (!mount || !mount.mountPoint || !mount.mountPoint.startsWith('/')) return false
  if (IGNORED_FS_TYPES.has(mount.fsType)) return false
  if (IGNORED_SINGLE_FILE_MOUNTS.has(mount.mountPoint)) return false
  if (mount.fsType === 'overlay' && mount.mountPoint !== '/') return false
  if (mount.mountPoint !== '/' && IGNORED_MOUNT_PREFIXES.some(prefix => matchesMountPrefix(prefix, mount.mountPoint))) {
    return false
  }
  if (mount.mountPoint !== '/' && IGNORED_DYNAMIC_MOUNT_PATTERN.test(mount.mountPoint)) {
    return false
  }
  return true
}

function isBetterMountCandidate(candidate, existing, isRootSubtree) {
  if (candidate.mountPoint === '/') return existing.mountPoint !== '/'
  if (existing.mountPoint === '/') return false
  if (typeof isRootSubtree === 'function') {
    const candRoot = isRootSubtree(candidate)
    const existRoot = isRootSubtree(existing)
    if (candRoot !== existRoot) return candRoot
  }
  return candidate.mountPoint.length < existing.mountPoint.length
}

function buildMountPlan(allLatestMounts, rolePaths, keyForMount, isRootSubtree) {
  const kept = allLatestMounts.filter(shouldKeepMount)
  if (kept.length === 0) return []

  const resolveKey = mount => keyForMount(mount) || ('path:' + mount.mountPoint)

  // 用过滤前的全量最新挂载表匹配角色路径：若某目录落在 tmpfs 上，不该被误归到根分区 /
  const rolesByKey = new Map()
  for (const item of Array.isArray(rolePaths) ? rolePaths : []) {
    if (!item || !item.path || !item.role) continue
    let best = null
    for (const mount of allLatestMounts) {
      if (matchesMountPrefix(mount.mountPoint, item.path) && (!best || mount.mountPoint.length > best.mountPoint.length)) {
        best = mount
      }
    }
    if (best && shouldKeepMount(best)) {
      const key = resolveKey(best)
      const set = rolesByKey.get(key) || new Set()
      set.add(item.role)
      rolesByKey.set(key, set)
    }
  }

  const deduped = new Map()
  for (const mount of kept) {
    const key = resolveKey(mount)
    const existing = deduped.get(key)
    if (!existing || isBetterMountCandidate(mount, existing, isRootSubtree)) {
      deduped.set(key, mount)
    }
  }

  return [...deduped.values()]
    .map(mount => ({
      device: mount.device,
      mountPoint: mount.mountPoint,
      fsType: mount.fsType,
      roles: [...(rolesByKey.get(resolveKey(mount)) || [])].sort(),
    }))
    .sort((left, right) => {
      if (left.mountPoint === '/') return -1
      if (right.mountPoint === '/') return 1
      const roleDiff = right.roles.length - left.roles.length
      return roleDiff !== 0 ? roleDiff : left.mountPoint.localeCompare(right.mountPoint)
    })
}

/**
 * 解析 `/proc/self/mountinfo` 并规划要 statfs 的挂载列表（Documentation/filesystems/proc.rst §3.5）。
 *
 * 行格式：
 *   mount_id parent_id major:minor root mount_point options [optional...] - fs_type source super_options
 * 按同 mount_point 后挂载覆盖先挂载（处理 ProtectHome=tmpfs 等遮蔽），再按 major:minor 去重。
 */
export function planDiskMountsFromMountinfo(raw, rolePaths = []) {
  const byMountPoint = new Map()
  for (const line of String(raw ?? '').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed) continue
    const parts = trimmed.split(/\s+/)
    const sepIndex = parts.indexOf('-', 6)
    if (sepIndex === -1 || parts.length < sepIndex + 3) continue
    const majorMinor = parts[2] || ''
    const root = unescapeMountOctal(parts[3] || '')
    const mountPoint = unescapeMountOctal(parts[4] || '')
    const fsType = parts[sepIndex + 1] || ''
    const device = unescapeMountOctal(parts[sepIndex + 2] || '')
    if (!/^\d+:\d+$/.test(majorMinor) || !mountPoint.startsWith('/') || !fsType) continue
    byMountPoint.set(mountPoint, { device, mountPoint, fsType, majorMinor, root })
  }

  return buildMountPlan(
    [...byMountPoint.values()],
    rolePaths,
    mount => 'devno:' + mount.majorMinor,
    mount => mount.root === '/',
  )
}

/** `/proc/self/mounts` 兜底规划器（当 mountinfo 不可读时使用）。 */
export function planDiskMountsFromMounts(raw, rolePaths = []) {
  const byMountPoint = new Map()
  for (const line of String(raw ?? '').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed) continue
    const parts = trimmed.split(/\s+/)
    if (parts.length < 3) continue
    const device = unescapeMountOctal(parts[0] || '')
    const mountPoint = unescapeMountOctal(parts[1] || '')
    const fsType = parts[2] || ''
    if (!mountPoint.startsWith('/') || !fsType) continue
    byMountPoint.set(mountPoint, { device, mountPoint, fsType })
  }

  return buildMountPlan(
    [...byMountPoint.values()],
    rolePaths,
    mount => (mount.device.startsWith('/dev/') ? 'dev:' + mount.device : 'path:' + mount.mountPoint),
  )
}

/* ───────────────────────── 块设备磁盘 I/O（/proc/diskstats） ───────────────────────── */

/**
 * 解析 `/proc/diskstats`（Documentation/admin-guide/iostats.rst）。
 *
 * 行格式：major minor devName
 *   [1] readsCompleted [2] readsMerged [3] sectorsRead [4] readMs
 *   [5] writesCompleted [6] writesMerged [7] sectorsWritten [8] writeMs
 *   [9] inFlight [10] ioMs [11] weightedIoMs ...
 * 只保留整盘设备（避免把分区和整盘重复算两遍）。
 */
export function parseProcDiskstats(raw) {
  const devices = []
  for (const line of String(raw ?? '').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed) continue
    const parts = trimmed.split(/\s+/)
    if (parts.length < 14) continue
    const name = parts[2]
    if (!WHOLE_BLOCK_DEVICE_PATTERN.test(name)) continue

    const readsCompleted = Number(parts[3])
    const sectorsRead = Number(parts[5])
    const writesCompleted = Number(parts[7])
    const sectorsWritten = Number(parts[9])
    const inFlight = Number(parts[11])
    const ioMs = Number(parts[12])
    const fields = [readsCompleted, sectorsRead, writesCompleted, sectorsWritten, inFlight, ioMs]
    if (fields.some(value => !Number.isFinite(value) || value < 0)) continue

    devices.push({
      name,
      readsCompleted,
      sectorsRead,
      writesCompleted,
      sectorsWritten,
      inFlight,
      ioMs,
    })
  }
  // 不在这里提前截断：调用方先剔除无读写的空占位块设备后再按 MAX_BLOCK_DEVICES 限额，
  // 避免前面十几块空闲 dm-*/sd* 把后面的活跃 nvme/vd 挤掉。
  return devices
}

/**
 * 计算单块磁盘两次 `/proc/diskstats` 采样间的吞吐、IOPS 与繁忙度。
 * 按 iostats.rst 要求检测计数器回绕/设备重建重置，遇到回退直接置 null 而不输出假数据。
 */
export function computeDiskIoDelta(prev, next, elapsedMs) {
  if (!prev || !next || !Number.isFinite(elapsedMs) || elapsedMs < MIN_SAMPLE_DELTA_MS) {
    return {
      readBytesPerSec: null,
      writeBytesPerSec: null,
      readIops: null,
      writeIops: null,
      busyPercent: null,
    }
  }
  const dReadSectors = next.sectorsRead - prev.sectorsRead
  const dWriteSectors = next.sectorsWritten - prev.sectorsWritten
  const dReads = next.readsCompleted - prev.readsCompleted
  const dWrites = next.writesCompleted - prev.writesCompleted
  const dIoMs = next.ioMs - prev.ioMs
  if (dReadSectors < 0 || dWriteSectors < 0 || dReads < 0 || dWrites < 0 || dIoMs < 0) {
    return {
      readBytesPerSec: null,
      writeBytesPerSec: null,
      readIops: null,
      writeIops: null,
      busyPercent: null,
    }
  }
  const seconds = elapsedMs / 1000
  return {
    readBytesPerSec: Math.round((dReadSectors * DISK_SECTOR_BYTES) / seconds),
    writeBytesPerSec: Math.round((dWriteSectors * DISK_SECTOR_BYTES) / seconds),
    readIops: roundDecimal(dReads / seconds, 1),
    writeIops: roundDecimal(dWrites / seconds, 1),
    busyPercent: clampPercent((dIoMs / elapsedMs) * 100),
  }
}

/* ───────────────────────── 网卡速率与排序 ───────────────────────── */

/** 限制要巡检的网卡数量：物理/非虚拟优先，避免数百条容器 veth 拖慢 sysfs 轮询。 */
export function selectBoundedInterfaceNames(names, isInternal = () => false, limit = MAX_NETWORK_INTERFACES) {
  const unique = [...new Set(
    (Array.isArray(names) ? names : [])
      .filter(name => typeof name === 'string' && SAFE_INTERFACE_NAME_PATTERN.test(name)),
  )]
  const rank = (name) => {
    if (isInternal(name)) return 2
    if (CONTAINER_OR_VIRTUAL_IFACE_PATTERN.test(name)) return 1
    return 0
  }
  return unique
    .sort((left, right) => {
      const diff = rank(left) - rank(right)
      return diff !== 0 ? diff : left.localeCompare(right)
    })
    .slice(0, limit)
}

/** 计算两次 sysfs 字节计数间的吞吐速率（字节/秒），遇到计数器重置返回 null。 */
export function computeNetworkRateDelta(prev, next) {
  if (!prev || !next) return { rxBytesPerSec: null, txBytesPerSec: null }
  const elapsedMs = next.timestampMs - prev.timestampMs
  if (!Number.isFinite(elapsedMs) || elapsedMs < MIN_SAMPLE_DELTA_MS) {
    return { rxBytesPerSec: null, txBytesPerSec: null }
  }
  const dRx = next.rxBytes - prev.rxBytes
  const dTx = next.txBytes - prev.txBytes
  if (dRx < 0 || dTx < 0) return { rxBytesPerSec: null, txBytesPerSec: null }
  const seconds = elapsedMs / 1000
  return {
    rxBytesPerSec: Math.round(dRx / seconds),
    txBytesPerSec: Math.round(dTx / seconds),
  }
}

/**
 * 汇总宿主底层主网卡的聚合吞吐与全部接口的累计错包/丢包，
 * 供系统监控页与 AI 工具消费，避免与「宿主网络 → 网卡」重复罗列完整接口表。
 *
 * 拓扑分层规则（依据内核 sysfs 拓扑标记区分底层网卡与叠加口，避免重复加总）：
 * 1. 若存在 sysfs 确认的底层硬件网卡（physical === true && !stacked），仅汇总硬件口；
 * 2. 否则（如容器内无 /sys/class/net/<name>/device），汇总非 stacked 接口；
 * 3. 若宿主仅剩隧道/叠加口作为唯一出口，则回落到全部非容器非回环接口。
 */
export function summarizeNetworkRates(interfaces) {
  const list = Array.isArray(interfaces) ? interfaces : []
  const candidates = []
  const errorInterfaces = []

  for (const iface of list) {
    if (!iface || !iface.name) continue
    const isVirtual = Boolean(iface.virtual) || CONTAINER_OR_VIRTUAL_IFACE_PATTERN.test(iface.name)
    const errors = (Number(iface.rxErrors) || 0) + (Number(iface.txErrors) || 0)
    const dropped = (Number(iface.rxDropped) || 0) + (Number(iface.txDropped) || 0)
    if (errors > 0 || dropped > 0) {
      errorInterfaces.push({
        name: iface.name,
        errors,
        dropped,
        virtual: isVirtual,
        internal: Boolean(iface.internal),
      })
    }
    if (iface.internal || isVirtual) continue
    candidates.push(iface)
  }

  const physicalSet = candidates.filter(iface => iface.physical === true && !iface.stacked)
  const nonStackedSet = physicalSet.length > 0
    ? physicalSet
    : candidates.filter(iface => !iface.stacked)
  const aggregateSet = nonStackedSet.length > 0 ? nonStackedSet : candidates

  let rxSum = 0
  let txSum = 0
  let hasRate = false
  let activePrimaryCount = 0

  for (const iface of aggregateSet) {
    if (iface.linkUp === true || iface.operState === 'up') activePrimaryCount += 1
    if (iface.rxBytesPerSec !== null && iface.rxBytesPerSec !== undefined && Number.isFinite(Number(iface.rxBytesPerSec))) {
      rxSum += Number(iface.rxBytesPerSec)
      hasRate = true
    }
    if (iface.txBytesPerSec !== null && iface.txBytesPerSec !== undefined && Number.isFinite(Number(iface.txBytesPerSec))) {
      txSum += Number(iface.txBytesPerSec)
      hasRate = true
    }
  }

  errorInterfaces.sort((left, right) => (right.errors + right.dropped) - (left.errors + left.dropped))

  return {
    rxBytesPerSec: hasRate ? rxSum : null,
    txBytesPerSec: hasRate ? txSum : null,
    primaryCount: aggregateSet.length,
    activePrimaryCount,
    totalCount: list.length,
    errorInterfaces: errorInterfaces.slice(0, 6),
  }
}

/* ───────────────────────── 硬件温度过滤与归一化 ───────────────────────── */

/**
 * 归一化原始毫摄氏度传感器读数列表（hwmon / thermal_zone）。
 * 过滤范围外异常值（<-40℃ 或 >150℃），同名传感器自动补序号避免列表 key 碰撞。
 */
export function normalizeThermalReadings(readings, limit = MAX_THERMAL_SENSORS) {
  const out = []
  const seen = new Set()

  for (const item of Array.isArray(readings) ? readings : []) {
    if (out.length >= limit) break
    if (!item || !Number.isFinite(item.milliCelsius)) continue
    const celsius = roundDecimal(item.milliCelsius / 1000, 1)
    if (!Number.isFinite(celsius) || celsius < -40 || celsius > 150) continue

    const maxCelsius = Number.isFinite(item.maxMilliCelsius)
      ? roundDecimal(item.maxMilliCelsius / 1000, 1)
      : null
    const critCelsius = Number.isFinite(item.critMilliCelsius)
      ? roundDecimal(item.critMilliCelsius / 1000, 1)
      : null

    const baseLabel = String(item.label ?? '').trim() || '温度传感器'
    let label = baseLabel
    let index = 2
    while (seen.has(label)) {
      label = `${baseLabel} #${index}`
      index += 1
    }
    seen.add(label)
    out.push({
      label,
      celsius,
      maxCelsius: maxCelsius !== null && maxCelsius > 0 && maxCelsius <= 150 ? maxCelsius : null,
      critCelsius: critCelsius !== null && critCelsius > 0 && critCelsius <= 150 ? critCelsius : null,
    })
  }
  return out
}
