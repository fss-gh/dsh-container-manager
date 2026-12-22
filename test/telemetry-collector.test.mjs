import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { createApi } from '../lib/api.js'
import { createActions } from '../lib/actions.js'
import { createConfigStore } from '../lib/config.js'
import { createMetricsStore, createSampler } from '../lib/metrics.js'
import { createPendingStore } from '../lib/pending.js'
import { hostLoad, parseMeminfo } from '../lib/stats.js'
import { createHostTelemetryCollector } from '../lib/telemetry/collector.js'
import { registerTools } from '../lib/tools.js'

function createFakeKernelEnv({ files = {}, dirs = {}, statfsMap = {}, osOverrides = {} } = {}) {
  const fileMap = new Map(Object.entries(files))
  const dirMap = new Map(Object.entries(dirs))
  const statfsCalls = []
  const readCalls = []

  const fsImpl = {
    async readFile(path) {
      readCalls.push(path)
      if (!fileMap.has(path)) {
        const err = new Error('ENOENT: ' + path)
        err.code = 'ENOENT'
        throw err
      }
      const value = fileMap.get(path)
      return typeof value === 'function' ? value() : value
    },
    async access(path) {
      if (!fileMap.has(path)) {
        const err = new Error('ENOENT: ' + path)
        err.code = 'ENOENT'
        throw err
      }
    },
    async readdir(path) {
      if (!dirMap.has(path)) {
        const err = new Error('ENOENT: ' + path)
        err.code = 'ENOENT'
        throw err
      }
      return dirMap.get(path)
    },
    async realpath(path) {
      if (path === '/opt/dsh-container' || path === '/var/lib/lxc' || path.endsWith('/data-dir')) {
        return path
      }
      const err = new Error('ENOENT: ' + path)
      err.code = 'ENOENT'
      throw err
    },
    async statfs(mountPoint) {
      statfsCalls.push(mountPoint)
      const entry = statfsMap[mountPoint]
      if (!entry) {
        const err = new Error('ENOENT: ' + mountPoint)
        err.code = 'ENOENT'
        throw err
      }
      return typeof entry === 'function' ? entry() : entry
    },
  }

  const osImpl = {
    hostname: () => 'lab-node-01',
    type: () => 'Linux',
    release: () => '6.12.0-generic',
    version: () => '#1 SMP PREEMPT',
    arch: () => 'x64',
    uptime: () => 86400,
    homedir: () => '/home/tester',
    totalmem: () => 8 * 1024 ** 3,
    freemem: () => 4 * 1024 ** 3,
    availableParallelism: () => 2,
    loadavg: () => [0.5, 0.4, 0.3],
    cpus: () => [
      { model: 'Generic x86_64 CPU', speed: 3200, times: { user: 100, nice: 0, sys: 50, idle: 850, irq: 0 } },
      { model: 'Generic x86_64 CPU', speed: 3200, times: { user: 100, nice: 0, sys: 50, idle: 850, irq: 0 } },
    ],
    networkInterfaces: () => ({
      eth0: [{ family: 'IPv4', address: '192.0.2.10', cidr: '192.0.2.10/24', mac: 'aa:bb:cc:dd:ee:01', internal: false }],
      veth01: [{ family: 'IPv6', address: 'fe80::1', cidr: 'fe80::1/64', mac: 'aa:bb:cc:dd:ee:02', internal: false }],
      lo: [{ family: 'IPv4', address: '127.0.0.1', cidr: '127.0.0.1/8', mac: '00:00:00:00:00:00', internal: true }],
    }),
    ...osOverrides,
  }

  const processImpl = {
    platform: 'linux',
    pid: 4242,
    version: 'v22.12.0',
    env: { INVOCATION_ID: 'unit-123' },
    uptime: () => 3600,
    memoryUsage: () => ({ rss: 64 * 1024 ** 2, heapUsed: 20 * 1024 ** 2, heapTotal: 32 * 1024 ** 2 }),
  }

  const v8Impl = {
    getHeapStatistics: () => ({ heap_size_limit: 512 * 1024 ** 2 }),
  }

  return { fileMap, dirMap, statfsCalls, readCalls, fsImpl, osImpl, processImpl, v8Impl }
}

test('采集器完成基线预热后产出 CPU 分态、PSI、多挂载盘角色、块 IO、网卡速率与温度', async () => {
  let mono = 10_000
  let wall = Date.parse('2026-12-11T10:00:00Z')
  let statTick = 0
  let rxBytes = 100_000
  let txBytes = 50_000
  let diskTick = 0

  const env = createFakeKernelEnv({
    files: {
      '/etc/os-release': 'PRETTY_NAME="Example Linux 12"\nNAME="Example Linux"\n',
      '/sys/class/dmi/id/sys_vendor': 'Acme\n',
      '/sys/class/dmi/id/product_name': 'RackNode X1\n',
      '/proc/uptime': '90000.5 180000.0\n',
      '/proc/loadavg': '0.84 0.62 0.51 2/410 1234\n',
      '/proc/stat': () => {
        statTick += 1
        if (statTick === 1) {
          return 'cpu 1000 0 500 8500 100 0 0 0\ncpu0 500 0 250 4250 50 0 0 0\ncpu1 500 0 250 4250 50 0 0 0\nprocs_running 2\nprocs_blocked 0\n'
        }
        return 'cpu 1300 0 600 9100 100 0 0 0\ncpu0 700 0 300 4500 50 0 0 0\ncpu1 600 0 300 4600 50 0 0 0\nprocs_running 3\nprocs_blocked 1\n'
      },
      '/proc/meminfo': [
        'MemTotal:       16000000 kB',
        'MemFree:         2000000 kB',
        'MemAvailable:   12000000 kB',
        'Buffers:          200000 kB',
        'Cached:          4000000 kB',
        'Shmem:            200000 kB',
        'SReclaimable:     300000 kB',
        'SwapTotal:       2000000 kB',
        'SwapFree:        1500000 kB',
      ].join('\n'),
      '/proc/pressure/cpu': 'some avg10=1.20 avg60=0.80 avg300=0.50 total=1000\n',
      '/proc/pressure/memory': 'some avg10=0.40 avg60=0.20 avg300=0.10 total=200\nfull avg10=0.05 avg60=0.01 avg300=0.00 total=10\n',
      '/proc/pressure/io': 'some avg10=2.50 avg60=1.10 avg300=0.60 total=3000\nfull avg10=0.30 avg60=0.10 avg300=0.05 total=400\n',
      '/proc/sys/net/ipv4/ip_forward': '1\n',
      '/proc/sys/net/netfilter/nf_conntrack_count': '1024\n',
      '/proc/sys/net/netfilter/nf_conntrack_max': '65536\n',
      '/proc/sys/fs/file-nr': '4096\t0\t1048576\n',
      '/proc/self/cgroup': '0::/system.slice/dsh.service\n',
      '/sys/fs/cgroup/system.slice/dsh.service/memory.max': '4294967296\n',
      '/sys/fs/cgroup/system.slice/dsh.service/memory.current': '536870912\n',
      '/sys/fs/cgroup/system.slice/dsh.service/memory.events': 'low 0\nhigh 4\nmax 0\noom 1\noom_kill 1\n',
      '/sys/fs/cgroup/system.slice/dsh.service/cpu.max': '200000 100000\n',
      '/sys/fs/cgroup/memory.max': 'max\n',
      '/sys/fs/cgroup/cpu.max': 'max 100000\n',
      '/proc/self/mountinfo': [
        '28 1 259:2 / / rw,relatime - ext4 /dev/nvme0n1p2 rw',
        '29 28 259:3 / /opt/dsh-container rw,relatime - btrfs /dev/nvme1n1p1 rw',
      ].join('\n'),
      '/proc/diskstats': () => {
        diskTick += 1
        if (diskTick === 1) return ' 259 0 nvme0n1 100 0 1000 100 50 0 500 50 0 100 100 0 0 0 0 0 0\n'
        return ' 259 0 nvme0n1 110 0 1200 120 60 0 700 70 1 250 250 0 0 0 0 0 0\n'
      },
      '/sys/devices/system/cpu/cpufreq/policy0/cpuinfo_max_freq': '4200000\n',
      '/sys/devices/system/cpu/cpufreq/policy0/scaling_cur_freq': '2400000\n',
      '/sys/devices/system/cpu/cpufreq/policy0/scaling_governor': 'schedutil\n',
      '/sys/class/net/eth0/operstate': 'up\n',
      '/sys/class/net/eth0/speed': '2500\n',
      '/sys/class/net/eth0/statistics/rx_bytes': () => String(rxBytes),
      '/sys/class/net/eth0/statistics/tx_bytes': () => String(txBytes),
      '/sys/class/net/eth0/statistics/rx_errors': '0\n',
      '/sys/class/net/eth0/statistics/tx_errors': '0\n',
      '/sys/class/net/eth0/statistics/rx_dropped': '1\n',
      '/sys/class/net/eth0/statistics/tx_dropped': '0\n',
      '/sys/class/net/veth01/operstate': 'up\n',
      '/sys/class/net/veth01/statistics/rx_bytes': '100\n',
      '/sys/class/net/veth01/statistics/tx_bytes': '100\n',
      '/sys/class/net/lo/operstate': 'unknown\n',
      '/sys/class/net/lo/statistics/rx_bytes': '100\n',
      '/sys/class/net/lo/statistics/tx_bytes': '100\n',
      '/sys/class/hwmon/hwmon0/name': 'k10temp\n',
      '/sys/class/hwmon/hwmon0/temp1_input': '51200\n',
      '/sys/class/hwmon/hwmon0/temp1_label': 'Tctl\n',
      '/sys/class/hwmon/hwmon0/temp1_max': '85000\n',
      '/sys/class/hwmon/hwmon0/temp1_crit': '95000\n',
      // 故障与禁用通道必须被过滤
      '/sys/class/hwmon/hwmon0/temp2_input': '99000\n',
      '/sys/class/hwmon/hwmon0/temp2_fault': '1\n',
      '/sys/class/hwmon/hwmon0/temp3_input': '60000\n',
      '/sys/class/hwmon/hwmon0/temp3_enable': '0\n',
    },
    dirs: {
      '/sys/devices/system/cpu/cpufreq': ['policy0'],
      '/sys/class/hwmon': ['hwmon0'],
      '/sys/class/hwmon/hwmon0': ['name', 'temp1_input', 'temp1_label', 'temp1_max', 'temp1_crit', 'temp2_input', 'temp2_fault', 'temp3_input', 'temp3_enable'],
    },
    statfsMap: {
      '/': { bsize: 4096, blocks: 1_000_000, bfree: 600_000, bavail: 550_000 },
      '/opt/dsh-container': { bsize: 4096, blocks: 2_000_000, bfree: 1_000_000, bavail: 1_000_000 },
    },
  })

  const collector = createHostTelemetryCollector({
    dataPaths: { dir: '/opt/dsh-container/data-dir' },
    configStore: { get: () => ({ compose: { root: '/opt/dsh-container/podman' } }) },
    nowMono: () => mono,
    nowWall: () => wall,
    fsImpl: env.fsImpl,
    osImpl: env.osImpl,
    processImpl: env.processImpl,
    v8Impl: env.v8Impl,
  })

  // 第 1 次：建立基线，CPU % 与速率为 null
  const first = await collector.collect()
  assert.equal(first.host.osPrettyName, 'Example Linux 12')
  assert.equal(first.host.machineModel, 'Acme RackNode X1')
  assert.equal(first.host.environment, 'systemd')
  assert.equal(first.cpu.usagePercent, null)
  assert.equal(first.cpu.maxSpeedMhz, 4200)
  assert.equal(first.cpu.curSpeedMhz, 2400)
  assert.equal(first.cpu.governor, 'schedutil')
  assert.equal(first.memory.usedPercent, 25)
  assert.equal(first.memory.swapPercent, 25)
  assert.equal(first.pressure.io.some.avg10, 2.5)
  assert.equal(first.kernel.ipForward, true)
  assert.equal(first.kernel.conntrack.count, 1024)
  assert.equal(first.kernel.conntrack.max, 65536)
  assert.equal(first.kernel.fileHandles.allocated, 4096)
  assert.equal(first.cgroup.memoryLimitBytes, 4294967296)
  assert.equal(first.cgroup.memoryOomKills, 1)
  assert.equal(first.cgroup.memoryHighEvents, 4)
  assert.equal(first.cgroup.cpuQuotaCores, 2)
  assert.equal(first.disks.length, 2)
  assert.deepEqual(first.disks[1].roles, ['Compose', '容器数据', '数据目录'])
  assert.equal(first.thermals.length, 1)
  assert.equal(first.thermals[0].label, 'k10temp · Tctl')
  assert.equal(first.thermals[0].celsius, 51.2)

  // TTL 内直接命中缓存
  const cached = await collector.collect()
  assert.equal(cached, first)

  // 2 秒后第 2 次采样：算出真实 CPU %、块 IO 与网卡速率
  mono += 2000
  wall += 2000
  rxBytes += 20_000
  txBytes += 10_000
  const second = await collector.collect()
  assert.equal(second.cpu.usagePercent, 40)
  assert.deepEqual(second.cpu.perCorePercent, [50, 30])
  assert.equal(second.diskIo.length, 1)
  assert.equal(second.diskIo[0].readBytesPerSec, 51_200)
  assert.equal(second.diskIo[0].writeBytesPerSec, 51_200)
  assert.equal(second.diskIo[0].busyPercent, 7.5)
  assert.equal(second.network[0].name, 'eth0')
  assert.equal(second.network[0].rxBytesPerSec, 10_000)
  assert.equal(second.network[0].txBytesPerSec, 5_000)
  assert.equal(second.network[1].virtual, true)
  assert.equal(second.network[2].internal, true)
  assert.equal(second.networkSummary.rxBytesPerSec, 10_000)
  assert.equal(second.networkSummary.txBytesPerSec, 5_000)
  assert.equal(second.networkSummary.errorInterfaces.length, 1)
  assert.equal(second.networkSummary.errorInterfaces[0].name, 'eth0')
})

test('挂起的 NFS 挂载超时后进入冷却期，不阻塞健康挂载且不重复堆积 statfs', async () => {
  let mono = 10_000
  let nfsCalls = 0
  const env = createFakeKernelEnv({
    files: {
      '/proc/loadavg': '0.1 0.1 0.1 1/100 1\n',
      '/proc/meminfo': 'MemTotal: 1000 kB\nMemAvailable: 500 kB\n',
      '/proc/self/mountinfo': [
        '28 1 259:2 / / rw - ext4 /dev/nvme0n1p2 rw',
        '29 28 0:45 / /mnt/nfs-stuck rw - nfs4 198.51.100.1:/export rw',
      ].join('\n'),
    },
    statfsMap: {
      '/': { bsize: 4096, blocks: 1000, bfree: 500, bavail: 500 },
      '/mnt/nfs-stuck': () => {
        nfsCalls += 1
        return new Promise(() => {}) // 永远卡在 D 状态
      },
    },
  })

  const collector = createHostTelemetryCollector({
    cacheTtlMs: 0,
    minForceRefreshMs: 0,
    ioTimeoutMs: 25,
    hungCooldownMs: 60_000,
    nowMono: () => mono,
    fsImpl: env.fsImpl,
    osImpl: env.osImpl,
    processImpl: env.processImpl,
    v8Impl: env.v8Impl,
  })

  const first = await collector.collect({ force: true })
  assert.equal(first.disks.length, 1)
  assert.equal(first.disks[0].mountPoint, '/')
  assert.equal(nfsCalls, 1)

  // 冷却期内再次采样，不会再向卡死的挂载发起第二次 statfs
  mono += 5000
  const second = await collector.collect({ force: true })
  assert.equal(second.disks.length, 1)
  assert.equal(nfsCalls, 1)
})

test('ProcSubset=pid 隐藏 /proc 时自动回落到 cgroup cpu.stat、NUMA sysfs 与 thermal_zone', async () => {
  let mono = 10_000
  let cgroupTick = 0
  const env = createFakeKernelEnv({
    files: {
      '/sys/devices/system/cpu/online': '0-3\n',
      '/sys/fs/cgroup/cpu.stat': () => {
        cgroupTick += 1
        return cgroupTick === 1
          ? 'usage_usec 1000000\nuser_usec 600000\nsystem_usec 400000\n'
          : 'usage_usec 3000000\nuser_usec 1800000\nsystem_usec 1200000\n'
      },
      '/sys/devices/system/node/node0/meminfo': 'Node 0 MemTotal: 8000 kB\nNode 0 MemFree: 4000 kB\nNode 0 FilePages: 1000 kB\nNode 0 Shmem: 0 kB\nNode 0 SReclaimable: 0 kB\n',
      '/sys/class/thermal/thermal_zone0/type': 'soc-thermal\n',
      '/sys/class/thermal/thermal_zone0/temp': '44500\n',
    },
    dirs: {
      '/sys/devices/system/node': ['node0'],
      '/sys/class/thermal': ['thermal_zone0'],
    },
    osOverrides: {
      cpus: () => [],
      networkInterfaces: () => { throw new Error('EACCES') },
    },
    statfsMap: {
      '/': { bsize: 4096, blocks: 1000, bfree: 500, bavail: 500 },
    },
  })

  const collector = createHostTelemetryCollector({
    cacheTtlMs: 0,
    minForceRefreshMs: 0,
    nowMono: () => mono,
    fsImpl: env.fsImpl,
    osImpl: env.osImpl,
    processImpl: env.processImpl,
    v8Impl: env.v8Impl,
  })

  const s1 = await collector.collect({ force: true })
  assert.equal(s1.cpu.logicalCores, 4)
  assert.equal(s1.cpu.source, 'cgroup')
  assert.equal(s1.memory.source, 'sysfs')
  assert.equal(s1.thermals[0].label, 'soc-thermal')
  assert.equal(s1.thermals[0].celsius, 44.5)

  // 1 秒后 4 核容量 4_000_000 us，消耗 2_000_000 us => 50%
  mono += 1000
  const s2 = await collector.collect({ force: true })
  assert.equal(s2.cpu.usagePercent, 50)
  assert.equal(s2.cpu.userPercent, 30)
  assert.equal(s2.cpu.systemPercent, 20)
})

test('hostLoad、metrics 采样器、GET /system 接口与 host_monitor 只读工具端到端联通', async () => {
  const fakeSnapshot = {
    collectedAt: '2026-12-11T10:00:00.000Z',
    host: { hostname: 'box', osPrettyName: 'Debian 12', kernelRelease: '6.12', arch: 'arm64', uptimeSeconds: 7200, environment: 'host' },
    cpu: { logicalCores: 4, usagePercent: 32.5, iowaitPercent: 1.2, load: { one: 0.7, five: 0.5, fifteen: 0.4, running: 1, total: 200 } },
    memory: { totalBytes: 8 * 1024 ** 3, availableBytes: 4 * 1024 ** 3, usedBytes: 4 * 1024 ** 3, usedPercent: 50, cachedBytes: 1024 ** 3, swapTotalBytes: 0, swapFreeBytes: 0, swapUsedBytes: 0, swapPercent: 0 },
    pressure: { cpu: { some: { avg10: 0.5, avg60: 0.2, avg300: 0.1, totalUsec: 100 }, full: null }, memory: { some: { avg10: 0.1, avg60: 0, avg300: 0, totalUsec: 10 }, full: null }, io: { some: { avg10: 1.4, avg60: 0.4, avg300: 0.2, totalUsec: 200 }, full: null } },
    cgroup: null,
    disks: [{ mountPoint: '/', device: '/dev/sda1', fsType: 'ext4', totalBytes: 100 * 1024 ** 3, usedBytes: 40 * 1024 ** 3, availableBytes: 60 * 1024 ** 3, usedPercent: 40, roles: ['数据目录'] }],
    diskIo: [],
    network: [],
    thermals: [{ label: 'cpu', celsius: 46.5, maxCelsius: 80, critCelsius: 95 }],
    runtime: { pid: 1, nodeVersion: 'v22.0.0', uptimeSeconds: 100, rssBytes: 1024 ** 2, heapUsedBytes: 0, heapTotalBytes: 0, heapLimitBytes: 0, metrics: null },
  }
  const telemetry = { async collect() { return fakeSnapshot } }

  // 1. hostLoad 兼容输出 + 附加字段
  const loaded = await hostLoad({ telemetry })
  assert.equal(loaded.ok, true)
  assert.equal(loaded.load.one, 0.7)
  assert.equal(loaded.memory.percent, 50)
  assert.equal(loaded.disks[0].mount, '/')
  assert.equal(loaded.cpu.usagePercent, 32.5)

  // 2. metrics 采样器顺带持久化 cpuPercent 与 PSI
  const tmpDir = mkdtempSync(join(tmpdir(), 'cm-sys-'))
  const store = createMetricsStore({ file: join(tmpDir, 'metrics.ndjson') })
  const sampler = createSampler({
    metrics: store,
    registry: {
      nodes: () => [{ id: 'local-podman' }],
      stats: async () => ({ ok: true, host: loaded, containers: [] }),
    },
  })
  const entry = await sampler.tick()
  assert.equal(entry.host['local-podman'].cpuPercent, 32.5)
  assert.equal(entry.host['local-podman'].ioPressure10, 1.4)
  const queried = store.query({ node: 'local-podman', minutes: 10 })
  assert.equal(queried.series[0].cpuPercent, 32.5)
  assert.equal(queried.series[0].ioPressure10, 1.4)
  assert.equal(queried.series[0].memPressure10, 0.1)

  // MemAvailable 为 0 时不误回退到 MemFree
  const zeroAvail = parseMeminfo('MemTotal: 1000 kB\nMemFree: 500 kB\nMemAvailable: 0 kB\n')
  assert.equal(zeroAvail.available, 0)
  assert.equal(zeroAvail.used, 1000 * 1024)

  // 3. GET /api/container-manager/system
  process.env.DSH_CM_DIR = tmpDir
  const configStore = createConfigStore({})
  const pendings = createPendingStore({ file: join(tmpDir, 'pending.json') })
  const audit = { append() {}, read() { return [] } }
  const actions = createActions({ registry: {}, configStore, pendings, audit })
  const api = createApi({
    registry: {},
    configStore,
    pendings,
    actions,
    audit,
    verify: () => ({ ok: true, principal: { kind: 'owner' } }),
    telemetry,
  })
  const state = { statusCode: 0, body: '', headers: {} }
  const res = {
    setHeader(k, v) { state.headers[k] = v },
    end(b) { state.body = b },
    set statusCode(v) { state.statusCode = v },
    get statusCode() { return state.statusCode },
  }
  await api.handle({ method: 'GET', url: '/api/container-manager/system', headers: { host: '127.0.0.1' } }, res)
  assert.equal(state.statusCode, 200)
  const parsed = JSON.parse(state.body)
  assert.equal(parsed.ok, true)
  assert.equal(parsed.data.cpu.usagePercent, 32.5)

  // 4. host_monitor 只读工具（readonly 角色也能调）
  const registered = new Map()
  registerTools(
    { tools: { register(spec) { registered.set(spec.name, spec) } } },
    { registry: {}, actions: {}, configStore: { get: () => ({ authz: { aiRole: 'readonly', deny: [] } }) }, telemetry },
  )
  const tool = registered.get('host_monitor')
  assert.ok(tool)
  const result = await tool.execute({})
  assert.equal(result.ok, true)
  assert.equal(result.system.host.hostname, 'box')
  const rendered = tool.output.render({}, result)
  assert.match(rendered[0].text, /CPU：32\.5%/)
  assert.match(rendered[0].text, /PSI 压力/)
  assert.match(rendered[0].text, /cpu 46\.5℃/)
})

test('采集器发现无 IP 的 sysfs 网卡、以 IFF_UP 识别隧道口、跳过禁用热区并回退热插拔 CPU 总计行', async () => {
  let mono = 10_000
  let statTick = 0
  const env = createFakeKernelEnv({
    files: {
      '/proc/loadavg': '0.5 0.4 0.3 1/100 1\n',
      '/proc/meminfo': 'MemTotal: 8000 kB\nMemAvailable: 4000 kB\n',
      '/proc/stat': () => {
        statTick += 1
        if (statTick === 1) {
          return 'cpu 1000 0 500 8500 0 0 0 0\ncpu0 500 0 250 4250 0 0 0 0\ncpu1 500 0 250 4250 0 0 0 0\n'
        }
        // cpu1 离线、cpu2 上线：应平滑退回总计 cpu 行而不是把 cpu2 减 cpu1
        return 'cpu 1200 0 600 9200 0 0 0 0\ncpu0 600 0 300 4600 0 0 0 0\ncpu2 99999 0 0 100 0 0 0 0\n'
      },
      '/proc/self/mountinfo': [
        '28 1 259:2 / / rw - ext4 /dev/nvme0n1p2 rw',
        '29 28 259:3 / /mnt/ssd rw - btrfs /dev/nvme1n1p1 rw',
      ].join('\n'),
      '/sys/class/net/eth0/operstate': 'up\n',
      '/sys/class/net/eth0/flags': '0x1003\n',
      '/sys/class/net/eth0/type': '1\n',
      '/sys/class/net/eth0/statistics/rx_bytes': '1000\n',
      '/sys/class/net/eth0/statistics/tx_bytes': '1000\n',
      '/sys/class/net/wg0/operstate': 'unknown\n',
      '/sys/class/net/wg0/flags': '0x91\n',
      '/sys/class/net/wg0/type': '65534\n',
      '/sys/class/net/wg0/statistics/rx_bytes': '5000\n',
      '/sys/class/net/wg0/statistics/tx_bytes': '4000\n',
      // 无 IP 的桥接从口 eth1，os.networkInterfaces() 中不存在，但 /sys/class/net 存在
      '/sys/class/net/eth1/operstate': 'down\n',
      '/sys/class/net/eth1/flags': '0x1002\n',
      '/sys/class/net/eth1/type': '1\n',
      '/sys/class/net/eth1/address': 'aa:bb:cc:dd:ee:99\n',
      '/sys/class/net/eth1/statistics/rx_bytes': '0\n',
      '/sys/class/net/eth1/statistics/tx_bytes': '0\n',
      '/sys/class/thermal/thermal_zone0/mode': 'disabled\n',
      '/sys/class/thermal/thermal_zone0/type': 'ignored-zone\n',
      '/sys/class/thermal/thermal_zone0/temp': '90000\n',
      '/sys/class/thermal/thermal_zone1/mode': 'enabled\n',
      '/sys/class/thermal/thermal_zone1/type': 'active-zone\n',
      '/sys/class/thermal/thermal_zone1/temp': '42000\n',
    },
    dirs: {
      '/sys/class/net': ['eth0', 'eth1', 'wg0'],
      '/sys/class/net/eth0': ['device', 'flags', 'operstate', 'statistics', 'type'],
      '/sys/class/net/eth1': ['address', 'device', 'flags', 'operstate', 'statistics', 'type'],
      '/sys/class/net/wg0': ['flags', 'operstate', 'statistics', 'type'],
      '/sys/class/thermal': ['thermal_zone0', 'thermal_zone1'],
    },
    osOverrides: {
      networkInterfaces: () => ({
        eth0: [{ family: 'IPv4', address: '192.0.2.2', cidr: '192.0.2.2/24', mac: 'aa:bb:cc:dd:ee:01', internal: false }],
        wg0: [{ family: 'IPv4', address: '198.51.100.2', cidr: '198.51.100.2/24', mac: '00:00:00:00:00:00', internal: false }],
      }),
    },
    statfsMap: {
      '/': { bsize: 4096, blocks: 1000, bfree: 500, bavail: 500 },
      '/mnt/ssd': { bsize: 4096, blocks: 2000, bfree: 1000, bavail: 1000 },
    },
  })

  // 模拟 /opt/link -> /mnt/ssd/containers，且子目录 /opt/link/podman 尚未创建
  env.fsImpl.realpath = async (targetPath) => {
    if (targetPath === '/opt/link') return '/mnt/ssd/containers'
    const err = new Error('ENOENT: ' + targetPath)
    err.code = 'ENOENT'
    throw err
  }

  const collector = createHostTelemetryCollector({
    configStore: { get: () => ({ compose: { root: '/opt/link/podman' } }) },
    cacheTtlMs: 0,
    minForceRefreshMs: 0,
    nowMono: () => mono,
    fsImpl: env.fsImpl,
    osImpl: env.osImpl,
    processImpl: env.processImpl,
    v8Impl: env.v8Impl,
  })

  const s1 = await collector.collect({ force: true })
  mono += 1000
  const s2 = await collector.collect({ force: true })

  // 热插拔回退总计行：delta user=200 + sys=100 => busy=300, idle=700 => total=1000 => 30%
  assert.equal(s2.cpu.usagePercent, 30)
  assert.equal(s2.cpu.perCorePercent, null)

  // 无 IP 的 eth1 被发现，wg0 保留在宿主接口列表并排在 down 的 eth1 前面，但主网卡聚合吞吐排除隧道口不双计
  const netNames = s2.network.map(n => n.name)
  assert.deepEqual(netNames, ['eth0', 'wg0', 'eth1'])
  assert.equal(s2.network.find(n => n.name === 'wg0').linkUp, true)
  assert.equal(s2.network.find(n => n.name === 'eth1').linkUp, false)
  assert.equal(s2.networkSummary.primaryCount, 2)
  assert.equal(s2.networkSummary.activePrimaryCount, 1)

  // disabled 热区被跳过
  assert.equal(s1.thermals.length, 1)
  assert.equal(s1.thermals[0].label, 'active-zone')

  // 尚未创建的 compose 子目录沿软链祖先正确标注到 /mnt/ssd
  const ssd = s1.disks.find(d => d.mountPoint === '/mnt/ssd')
  assert.ok(ssd)
  assert.deepEqual(ssd.roles, ['Compose'])
})

test('rootful 与 rootless Podman 存储目录分别标注到对应挂载且同盘去重', async () => {
  const env = createFakeKernelEnv({
    files: {
      '/proc/loadavg': '0.1 0.1 0.1 1/100 1\n',
      '/proc/meminfo': 'MemTotal: 8000 kB\nMemAvailable: 4000 kB\n',
      '/proc/self/mountinfo': [
        '28 1 259:2 / / rw - ext4 /dev/nvme0n1p2 rw',
        '29 28 259:3 / /var/lib/containers rw - xfs /dev/nvme1n1p1 rw',
      ].join('\n'),
    },
    statfsMap: {
      '/': { bsize: 4096, blocks: 1000, bfree: 500, bavail: 500 },
      '/var/lib/containers': { bsize: 4096, blocks: 2000, bfree: 1000, bavail: 1000 },
    },
  })

  // 场景 1：仅 rootful /var/lib/containers/storage 存在，挂在独立磁盘 /var/lib/containers 上
  env.fsImpl.realpath = async (targetPath) => {
    if (targetPath === '/var/lib/containers/storage') return targetPath
    const err = new Error('ENOENT: ' + targetPath)
    err.code = 'ENOENT'
    throw err
  }

  const collector = createHostTelemetryCollector({
    cacheTtlMs: 0,
    minForceRefreshMs: 0,
    fsImpl: env.fsImpl,
    osImpl: env.osImpl,
    processImpl: env.processImpl,
    v8Impl: env.v8Impl,
  })

  const rootfulOnly = await collector.collect({ force: true })
  const rootDisk = rootfulOnly.disks.find(d => d.mountPoint === '/')
  const containersDisk = rootfulOnly.disks.find(d => d.mountPoint === '/var/lib/containers')
  assert.deepEqual(rootDisk.roles, [])
  assert.deepEqual(containersDisk.roles, ['Podman 存储'])

  // 场景 2：rootless 与 rootful 同时落在同一挂载 /var/lib/containers 时，角色去重不重复显示
  env.fsImpl.realpath = async (targetPath) => {
    if (targetPath === '/var/lib/containers/storage') return '/var/lib/containers/storage'
    if (targetPath === '/home/tester/.local/share/containers/storage') return '/var/lib/containers/rootless-storage'
    const err = new Error('ENOENT: ' + targetPath)
    err.code = 'ENOENT'
    throw err
  }

  const bothSameMount = await collector.collect({ force: true })
  const dedupDisk = bothSameMount.disks.find(d => d.mountPoint === '/var/lib/containers')
  assert.deepEqual(dedupDisk.roles, ['Podman 存储'])
})

test('多个候选角色指向同一路径时并发解析共享结果且不丢失角色标注', async () => {
  const env = createFakeKernelEnv({
    files: {
      '/proc/loadavg': '0.1 0.1 0.1 1/100 1\n',
      '/proc/meminfo': 'MemTotal: 8000 kB\nMemAvailable: 4000 kB\n',
      '/proc/self/mountinfo': [
        '28 1 259:2 / / rw - ext4 /dev/nvme0n1p2 rw',
        '29 28 259:3 / /mnt/ssd rw - btrfs /dev/nvme1n1p1 rw',
      ].join('\n'),
    },
    statfsMap: {
      '/': { bsize: 4096, blocks: 1000, bfree: 500, bavail: 500 },
      '/mnt/ssd': { bsize: 4096, blocks: 2000, bfree: 1000, bavail: 1000 },
    },
  })

  let realpathCalls = 0
  env.fsImpl.realpath = async (targetPath) => {
    if (targetPath === '/opt/dsh-container') {
      realpathCalls += 1
      await new Promise(resolve => setTimeout(resolve, 5))
      return '/mnt/ssd/dsh-container'
    }
    const err = new Error('ENOENT: ' + targetPath)
    err.code = 'ENOENT'
    throw err
  }

  const collector = createHostTelemetryCollector({
    configStore: { get: () => ({ compose: { root: '/opt/dsh-container' } }) },
    cacheTtlMs: 0,
    minForceRefreshMs: 0,
    fsImpl: env.fsImpl,
    osImpl: env.osImpl,
    processImpl: env.processImpl,
    v8Impl: env.v8Impl,
  })

  const snap = await collector.collect({ force: true })
  const rootDisk = snap.disks.find(d => d.mountPoint === '/')
  const ssdDisk = snap.disks.find(d => d.mountPoint === '/mnt/ssd')
  assert.equal(realpathCalls, 1)
  assert.deepEqual(rootDisk.roles, [])
  assert.deepEqual(ssdDisk.roles, ['Compose', '容器数据'])
})

test('磁盘占用率按非 root 可用总容量计算（对齐 POSIX/GNU df 口径）且保留原始字节数', async () => {
  const env = createFakeKernelEnv({
    files: {
      '/proc/loadavg': '0.1 0.1 0.1 1/100 1\n',
      '/proc/meminfo': 'MemTotal: 8000 kB\nMemAvailable: 4000 kB\n',
      '/proc/self/mountinfo': [
        '28 1 259:1 / / rw - ext4 /dev/nvme0n1p1 rw',
        '29 28 259:2 / /mnt/full rw - ext4 /dev/nvme0n1p2 rw',
        '30 28 259:3 / /mnt/reserved rw - ext4 /dev/nvme0n1p3 rw',
      ].join('\n'),
    },
    statfsMap: {
      '/': { bsize: 4096, blocks: 100, bfree: 16, bavail: 11 },
      '/mnt/full': { bsize: 4096, blocks: 100, bfree: 5, bavail: 0 },
      '/mnt/reserved': { bsize: 4096, blocks: 100, bfree: 100, bavail: 0 },
    },
  })

  const collector = createHostTelemetryCollector({
    cacheTtlMs: 0,
    minForceRefreshMs: 0,
    fsImpl: env.fsImpl,
    osImpl: env.osImpl,
    processImpl: env.processImpl,
    v8Impl: env.v8Impl,
  })

  const snap = await collector.collect({ force: true })
  const rootDisk = snap.disks.find(d => d.mountPoint === '/')
  const fullDisk = snap.disks.find(d => d.mountPoint === '/mnt/full')
  const reservedDisk = snap.disks.find(d => d.mountPoint === '/mnt/reserved')

  assert.equal(rootDisk.totalBytes, 100 * 4096)
  assert.equal(rootDisk.usedBytes, 84 * 4096)
  assert.equal(rootDisk.availableBytes, 11 * 4096)
  assert.equal(rootDisk.usedPercent, 88.4)

  assert.equal(fullDisk.totalBytes, 100 * 4096)
  assert.equal(fullDisk.usedBytes, 95 * 4096)
  assert.equal(fullDisk.availableBytes, 0)
  assert.equal(fullDisk.usedPercent, 100)

  assert.equal(reservedDisk.totalBytes, 100 * 4096)
  assert.equal(reservedDisk.usedBytes, 0)
  assert.equal(reservedDisk.availableBytes, 0)
  assert.equal(reservedDisk.usedPercent, 0)
})

test('块设备 IO 截断前优先保留物理盘并按实时吞吐/忙碌度/在途与累计次数排序，全量维护基线', async () => {
  let mono = 10_000
  let tick = 0

  const formatDiskstat = (major, minor, name, {
    reads = 0,
    sectorsRead = 0,
    writes = 0,
    sectorsWritten = 0,
    inFlight = 0,
    ioMs = 0,
  }) => ` ${major} ${minor} ${name} ${reads} 0 ${sectorsRead} 0 ${writes} 0 ${sectorsWritten} 0 ${inFlight} ${ioMs} 0 0 0 0 0 0 0`

  const buildDiskstats = () => {
    tick += 1
    const lines = []
    for (let i = 0; i < 18; i += 1) {
      const baseOps = 1000 + i * 100
      let reads = baseOps
      let sectorsRead = baseOps * 8
      let writes = 500
      let sectorsWritten = 4000
      let inFlight = 0
      let ioMs = 1000

      if (tick === 2 && i === 0) {
        // 第 1 次被截断出前 16 的 dm-0 在第 2 次产生高吞吐，验证基线未被丢弃
        reads += 100
        sectorsRead += 2000
        writes += 50
        sectorsWritten += 1000
        ioMs += 500
      } else if (tick === 2 && i === 1) {
        // 无吞吐但有忙碌度
        ioMs += 200
      } else if (tick === 2 && i === 2) {
        // 无吞吐无忙碌度但在途 IO 非零
        inFlight = 4
      } else if (tick === 3 && i === 0) {
        // 保持第 2 次累计值不变（静默）
        reads += 100
        sectorsRead += 2000
        writes += 50
        sectorsWritten += 1000
        ioMs += 500
      } else if (tick === 3 && i === 1) {
        ioMs += 200
      } else if (tick === 3 && i === 17) {
        // 模拟计数器回绕重置（rates 回到 null），验证 null 不输给空闲 0%
        reads = 9999
        sectorsRead = 100
        writes = 1
        sectorsWritten = 10
        ioMs = 50
      }
      lines.push(formatDiskstat(253, i, `dm-${i}`, { reads, sectorsRead, writes, sectorsWritten, inFlight, ioMs }))
    }

    // nvme0n1 排在 18 个 dm-* 之后且累计次数远低于它们
    if (tick === 1) {
      lines.push(formatDiskstat(259, 0, 'nvme0n1', { reads: 10, sectorsRead: 80, writes: 5, sectorsWritten: 40, inFlight: 0, ioMs: 10 }))
    } else if (tick === 2) {
      lines.push(formatDiskstat(259, 0, 'nvme0n1', { reads: 20, sectorsRead: 280, writes: 10, sectorsWritten: 140, inFlight: 0, ioMs: 60 }))
    } else {
      lines.push(formatDiskstat(259, 0, 'nvme0n1', { reads: 20, sectorsRead: 280, writes: 10, sectorsWritten: 140, inFlight: 0, ioMs: 60 }))
    }
    return lines.join('\n') + '\n'
  }

  const env = createFakeKernelEnv({
    files: {
      '/proc/loadavg': '0.1 0.1 0.1 1/100 1\n',
      '/proc/meminfo': 'MemTotal: 8000 kB\nMemAvailable: 4000 kB\n',
      '/proc/self/mountinfo': '28 1 259:1 / / rw - ext4 /dev/nvme0n1p1 rw\n',
      '/proc/diskstats': buildDiskstats,
    },
    statfsMap: {
      '/': { bsize: 4096, blocks: 1000, bfree: 500, bavail: 500 },
    },
  })

  const collector = createHostTelemetryCollector({
    cacheTtlMs: 0,
    minForceRefreshMs: 0,
    nowMono: () => mono,
    fsImpl: env.fsImpl,
    osImpl: env.osImpl,
    processImpl: env.processImpl,
    v8Impl: env.v8Impl,
  })

  // 第 1 次（预热，速率均为 null）：nvme0n1 排在第 0 位，dm-* 按累计操作降序
  const s1 = await collector.collect({ force: true })
  assert.equal(s1.diskIo.length, 16)
  assert.equal(s1.diskIo[0].name, 'nvme0n1')
  assert.equal(s1.diskIo[0].readBytesPerSec, null)
  assert.equal(s1.diskIo[1].name, 'dm-17')
  assert.equal(s1.diskIo.some(row => row.name === 'dm-0'), false)

  // 第 2 次（活跃 IO）：nvme0n1 仍在首位，原先被截断的 dm-0 保留了基线并凭最高吞吐排在第 1 位
  mono += 2000
  const s2 = await collector.collect({ force: true })
  assert.equal(s2.diskIo.length, 16)
  assert.equal(s2.diskIo[0].name, 'nvme0n1')
  assert.equal(s2.diskIo[0].readBytesPerSec, 51_200)
  assert.equal(s2.diskIo[1].name, 'dm-0')
  assert.equal(s2.diskIo[1].readBytesPerSec, 512_000)
  assert.equal(s2.diskIo[1].writeBytesPerSec, 256_000)
  assert.equal(s2.diskIo[2].name, 'dm-1')
  assert.equal(s2.diskIo[2].busyPercent, 10)
  assert.equal(s2.diskIo[3].name, 'dm-2')
  assert.equal(s2.diskIo[3].inFlight, 4)

  // 第 3 次（静默与计数器重置）：nvme0n1 依旧首位不被挤出，计数器重置（rates=null）的 dm-17 不输给空闲 0% 设备
  mono += 2000
  const s3 = await collector.collect({ force: true })
  assert.equal(s3.diskIo.length, 16)
  assert.equal(s3.diskIo[0].name, 'nvme0n1')
  assert.equal(s3.diskIo[0].readBytesPerSec, 0)
  assert.equal(s3.diskIo[1].name, 'dm-17')
  assert.equal(s3.diskIo[1].busyPercent, null)
})

test('网卡聚合吞吐按 Linux sysfs 拓扑只加总底层硬件口，排除自定义隧道、网桥、聚合与 VLAN 的重复计数', async () => {
  let mono = 10_000
  let tick = 0
  const env = createFakeKernelEnv({
    files: {
      '/proc/loadavg': '0.1 0.1 0.1 1/100 1\n',
      '/proc/meminfo': 'MemTotal: 8000 kB\nMemAvailable: 4000 kB\n',
      '/proc/self/mountinfo': '28 1 259:2 / / rw - ext4 /dev/nvme0n1p2 rw\n',
      // 底层物理口 eth0：有 device、无 lower_*
      '/sys/class/net/eth0/operstate': 'up\n',
      '/sys/class/net/eth0/type': '1\n',
      '/sys/class/net/eth0/statistics/rx_bytes': () => String(tick === 1 ? 10_000 : 20_000),
      '/sys/class/net/eth0/statistics/tx_bytes': () => String(tick === 1 ? 5_000 : 11_000),
      // 任意自定义名称的 WireGuard 隧道：无 device、type=65534 (ARPHRD_NONE)
      '/sys/class/net/mesh-uplink/operstate': 'unknown\n',
      '/sys/class/net/mesh-uplink/flags': '0x91\n',
      '/sys/class/net/mesh-uplink/type': '65534\n',
      '/sys/class/net/mesh-uplink/statistics/rx_bytes': () => String(tick === 1 ? 10_000 : 19_000),
      '/sys/class/net/mesh-uplink/statistics/tx_bytes': () => String(tick === 1 ? 5_000 : 10_000),
      // 任意自定义名称的宿主机网桥：无 device、有 lower_eth0
      '/sys/class/net/lan-bridge/operstate': 'up\n',
      '/sys/class/net/lan-bridge/type': '1\n',
      '/sys/class/net/lan-bridge/statistics/rx_bytes': () => String(tick === 1 ? 10_000 : 20_000),
      '/sys/class/net/lan-bridge/statistics/tx_bytes': () => String(tick === 1 ? 5_000 : 11_000),
      // 物理蜂窝调制解调器 wwan0：有 device、无 lower_*、type=65534 (raw-ip)，仍应计为硬件口
      '/sys/class/net/wwan0/operstate': 'up\n',
      '/sys/class/net/wwan0/type': '65534\n',
      '/sys/class/net/wwan0/statistics/rx_bytes': () => String(tick === 1 ? 1_000 : 2_000),
      '/sys/class/net/wwan0/statistics/tx_bytes': () => String(tick === 1 ? 1_000 : 1_500),
    },
    dirs: {
      '/sys/class/net': ['eth0', 'mesh-uplink', 'lan-bridge', 'wwan0'],
      '/sys/class/net/eth0': ['device', 'operstate', 'statistics', 'type'],
      '/sys/class/net/mesh-uplink': ['flags', 'operstate', 'statistics', 'type'],
      '/sys/class/net/lan-bridge': ['lower_eth0', 'operstate', 'statistics', 'type'],
      '/sys/class/net/wwan0': ['device', 'operstate', 'statistics', 'type'],
    },
    statfsMap: { '/': { bsize: 4096, blocks: 1000, bfree: 500, bavail: 500 } },
  })

  const collector = createHostTelemetryCollector({
    cacheTtlMs: 0,
    minForceRefreshMs: 0,
    nowMono: () => mono,
    fsImpl: env.fsImpl,
    osImpl: env.osImpl,
    processImpl: env.processImpl,
    v8Impl: env.v8Impl,
  })

  tick = 1
  await collector.collect({ force: true })
  tick = 2
  mono += 1000
  const snap = await collector.collect({ force: true })

  const eth0 = snap.network.find(n => n.name === 'eth0')
  const wwan0 = snap.network.find(n => n.name === 'wwan0')
  const tunnel = snap.network.find(n => n.name === 'mesh-uplink')
  const bridge = snap.network.find(n => n.name === 'lan-bridge')

  assert.equal(eth0.physical, true)
  assert.equal(eth0.stacked, false)
  assert.equal(wwan0.physical, true)
  assert.equal(wwan0.stacked, false)
  assert.equal(tunnel.physical, false)
  assert.equal(tunnel.stacked, true)
  assert.equal(tunnel.virtual, false)
  assert.equal(bridge.physical, false)
  assert.equal(bridge.stacked, true)
  assert.equal(bridge.virtual, false)

  // 聚合吞吐只计底层硬件口 eth0 (10000/6000) + wwan0 (1000/500)，不重复计入自定义隧道与网桥
  assert.equal(snap.networkSummary.rxBytesPerSec, 11_000)
  assert.equal(snap.networkSummary.txBytesPerSec, 6_500)
  assert.equal(snap.networkSummary.primaryCount, 2)
  assert.equal(snap.networkSummary.activePrimaryCount, 2)
  assert.equal(snap.networkSummary.totalCount, 4)
})

test('容器无 device 场景与纯隧道宿主：空桥、空聚合、TAP (tun_flags) 正确识别为叠加口且 listDir 不可读时不误伤硬件口', async () => {
  // 场景 1：容器内无 device，eth0 与 TAP(zt0) 及空桥(empty-br) 并存 -> 仅汇总 eth0
  let mono = 10_000
  let tick = 0
  const containerEnv = createFakeKernelEnv({
    files: {
      '/proc/loadavg': '0.1 0.1 0.1 1/100 1\n',
      '/proc/meminfo': 'MemTotal: 8000 kB\nMemAvailable: 4000 kB\n',
      '/proc/self/mountinfo': '28 1 259:2 / / rw - ext4 /dev/nvme0n1p2 rw\n',
      '/sys/class/net/eth0/operstate': 'up\n',
      '/sys/class/net/eth0/type': '1\n',
      '/sys/class/net/eth0/statistics/rx_bytes': () => String(tick === 1 ? 1000 : 5000),
      '/sys/class/net/eth0/statistics/tx_bytes': () => String(tick === 1 ? 1000 : 3000),
      '/sys/class/net/zt0/operstate': 'unknown\n',
      '/sys/class/net/zt0/flags': '0x1003\n',
      '/sys/class/net/zt0/type': '1\n',
      '/sys/class/net/zt0/statistics/rx_bytes': () => String(tick === 1 ? 1000 : 4500),
      '/sys/class/net/zt0/statistics/tx_bytes': () => String(tick === 1 ? 1000 : 2500),
      '/sys/class/net/empty-br/operstate': 'up\n',
      '/sys/class/net/empty-br/type': '1\n',
      '/sys/class/net/empty-br/statistics/rx_bytes': '0\n',
      '/sys/class/net/empty-br/statistics/tx_bytes': '0\n',
    },
    dirs: {
      '/sys/class/net': ['eth0', 'zt0', 'empty-br'],
      '/sys/class/net/eth0': ['operstate', 'statistics', 'type'],
      '/sys/class/net/zt0': ['flags', 'operstate', 'statistics', 'tun_flags', 'type'],
      '/sys/class/net/empty-br': ['bridge', 'operstate', 'statistics', 'type'],
    },
    statfsMap: { '/': { bsize: 4096, blocks: 1000, bfree: 500, bavail: 500 } },
  })
  const c1 = createHostTelemetryCollector({
    cacheTtlMs: 0,
    minForceRefreshMs: 0,
    nowMono: () => mono,
    fsImpl: containerEnv.fsImpl,
    osImpl: containerEnv.osImpl,
    processImpl: containerEnv.processImpl,
    v8Impl: containerEnv.v8Impl,
  })
  tick = 1
  await c1.collect({ force: true })
  tick = 2
  mono += 1000
  const s1 = await c1.collect({ force: true })
  assert.equal(s1.network.find(n => n.name === 'zt0').stacked, true)
  assert.equal(s1.network.find(n => n.name === 'empty-br').stacked, true)
  assert.equal(s1.networkSummary.rxBytesPerSec, 4000)
  assert.equal(s1.networkSummary.txBytesPerSec, 2000)
  assert.equal(s1.networkSummary.primaryCount, 1)

  // 场景 2：纯隧道宿主（仅有 wg0 与一个空聚合口 empty-bond）-> 回落到全部非容器候选中读取隧道吞吐而非被空聚合口拦截
  let tick2 = 0
  const tunnelEnv = createFakeKernelEnv({
    files: {
      '/proc/loadavg': '0.1 0.1 0.1 1/100 1\n',
      '/proc/meminfo': 'MemTotal: 8000 kB\nMemAvailable: 4000 kB\n',
      '/proc/self/mountinfo': '28 1 259:2 / / rw - ext4 /dev/nvme0n1p2 rw\n',
      '/sys/class/net/wg0/operstate': 'unknown\n',
      '/sys/class/net/wg0/flags': '0x91\n',
      '/sys/class/net/wg0/type': '65534\n',
      '/sys/class/net/wg0/statistics/rx_bytes': () => String(tick2 === 1 ? 1000 : 3000),
      '/sys/class/net/wg0/statistics/tx_bytes': () => String(tick2 === 1 ? 1000 : 2000),
      '/sys/class/net/empty-bond/operstate': 'down\n',
      '/sys/class/net/empty-bond/type': '1\n',
      '/sys/class/net/empty-bond/statistics/rx_bytes': '0\n',
      '/sys/class/net/empty-bond/statistics/tx_bytes': '0\n',
    },
    dirs: {
      '/sys/class/net': ['wg0', 'empty-bond'],
      '/sys/class/net/wg0': ['flags', 'operstate', 'statistics', 'type'],
      '/sys/class/net/empty-bond': ['bonding', 'operstate', 'statistics', 'type'],
    },
    statfsMap: { '/': { bsize: 4096, blocks: 1000, bfree: 500, bavail: 500 } },
  })
  const c2 = createHostTelemetryCollector({
    cacheTtlMs: 0,
    minForceRefreshMs: 0,
    nowMono: () => mono,
    fsImpl: tunnelEnv.fsImpl,
    osImpl: tunnelEnv.osImpl,
    processImpl: tunnelEnv.processImpl,
    v8Impl: tunnelEnv.v8Impl,
  })
  tick2 = 1
  await c2.collect({ force: true })
  tick2 = 2
  mono += 1000
  const s2 = await c2.collect({ force: true })
  assert.equal(s2.network.find(n => n.name === 'empty-bond').stacked, true)
  assert.equal(s2.networkSummary.rxBytesPerSec, 2000)
  assert.equal(s2.networkSummary.txBytesPerSec, 1000)

  // 场景 3：listDir(base) 不可读时，wwan0 (type=65534) 不得因缺失 dirEntries 被误标为 stacked: true
  const noDirEnv = createFakeKernelEnv({
    files: {
      '/proc/loadavg': '0.1 0.1 0.1 1/100 1\n',
      '/proc/meminfo': 'MemTotal: 8000 kB\nMemAvailable: 4000 kB\n',
      '/proc/self/mountinfo': '28 1 259:2 / / rw - ext4 /dev/nvme0n1p2 rw\n',
      '/sys/class/net/wwan0/operstate': 'up\n',
      '/sys/class/net/wwan0/type': '65534\n',
      '/sys/class/net/wwan0/statistics/rx_bytes': '100\n',
      '/sys/class/net/wwan0/statistics/tx_bytes': '100\n',
    },
    dirs: { '/sys/class/net': ['wwan0'] },
    statfsMap: { '/': { bsize: 4096, blocks: 1000, bfree: 500, bavail: 500 } },
  })
  const c3 = createHostTelemetryCollector({
    cacheTtlMs: 0,
    minForceRefreshMs: 0,
    fsImpl: noDirEnv.fsImpl,
    osImpl: noDirEnv.osImpl,
    processImpl: noDirEnv.processImpl,
    v8Impl: noDirEnv.v8Impl,
  })
  const s3 = await c3.collect({ force: true })
  assert.equal(s3.network[0].physical, null)
  assert.equal(s3.network[0].stacked, false)
})
