import test from 'node:test'
import assert from 'node:assert/strict'

import {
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
  planDiskMountsFromMountinfo,
  planDiskMountsFromMounts,
  resolveEffectiveCgroupLimits,
  selectBoundedInterfaceNames,
  summarizeNetworkRates,
} from '../lib/telemetry/parsers.js'

test('parseOsRelease 与 formatHardwareModel 正确解析发行版并剔除 OEM 占位符', () => {
  const os = parseOsRelease([
    '# comment',
    'NAME="Example Linux"',
    'PRETTY_NAME="Example Linux 12"',
    'VERSION_ID=12',
  ].join('\n'))
  assert.equal(os.prettyName, 'Example Linux 12')
  assert.equal(os.name, 'Example Linux')
  assert.equal(os.version, '12')

  assert.equal(formatHardwareModel({ sysVendor: 'To be filled by O.E.M.', productName: 'Default string' }), null)
  assert.equal(formatHardwareModel({ sysVendor: 'Acme', productName: 'Acme Workstation P3' }), 'Acme Workstation P3')
  assert.equal(formatHardwareModel({ sysVendor: 'BoardCo', productName: 'SBC-R6' }), 'BoardCo SBC-R6')
  assert.equal(formatHardwareModel({ deviceTreeModel: 'Example ARM Board\0' }), 'Example ARM Board')
})

test('detectRuntimeEnvironment 区分容器、systemd 与宿主机', () => {
  assert.equal(detectRuntimeEnvironment({ hasPodmanEnv: true }), 'podman')
  assert.equal(detectRuntimeEnvironment({ hasDockerEnv: true }), 'docker')
  assert.equal(detectRuntimeEnvironment({ cgroupText: '0::/system.slice/lxc.service' }), 'container')
  assert.equal(detectRuntimeEnvironment({ hasSystemdInvocation: true }), 'systemd')
  assert.equal(detectRuntimeEnvironment({}), 'host')
})

test('parseProcUptime 与 parseLoadavg 处理正常与异常输入', () => {
  assert.equal(parseProcUptime('123456.78 987654.32\n'), 123456)
  assert.equal(parseProcUptime(''), null)
  assert.equal(parseProcUptime('-10 0'), null)

  const load = parseLoadavg('1.25 0.90 0.72 3/612 98765\n')
  assert.deepEqual(load, { one: 1.25, five: 0.9, fifteen: 0.72, running: 3, total: 612 })
})

test('parseCpuListCount 解析单核、连续区间与离散区间', () => {
  assert.equal(parseCpuListCount('0'), 1)
  assert.equal(parseCpuListCount('0-7\n'), 8)
  assert.equal(parseCpuListCount('0-3,8-11,16'), 9)
  assert.equal(parseCpuListCount('5-2'), null)
  assert.equal(parseCpuListCount(''), null)
  assert.equal(parseCpuListCount('0,abc'), null)
})

test('parseProcStat 与 computeCpuDelta 精确拆解各态并容忍 iowait 回退', () => {
  const sample1 = parseProcStat([
    'cpu  1000 100 500 8000 200 10 40 50 0 0',
    'cpu0 500 50 250 4000 100 5 20 25 0 0',
    'cpu1 500 50 250 4000 100 5 20 25 0 0',
    'ctxt 123456',
    'btime 1700000000',
    'procs_running 2',
    'procs_blocked 1',
  ].join('\n'))
  assert.equal(sample1.isPerCore, true)
  assert.equal(sample1.samples.length, 2)
  assert.equal(sample1.procsRunning, 2)
  assert.equal(sample1.procsBlocked, 1)
  assert.equal(sample1.bootTimeEpochSec, 1700000000)

  // cpu0 满载 50%，cpu1 遇到 iowait 回退（95 < 100，proc.rst §1.7 已知行为）
  const sample2 = parseProcStat([
    'cpu  1250 100 600 8450 195 10 40 100 0 0',
    'cpu0 700 50 300 4200 100 5 20 75 0 0',
    'cpu1 550 50 300 4250 95 5 20 25 0 0',
  ].join('\n'))

  const delta = computeCpuDelta(sample1.samples, sample2.samples)
  assert.ok(delta)
  // cpu0: user+200, sys+50, steal+50 => busy=300, idle+200 => total=500 => 60%
  // cpu1: user+50, sys+50, steal+0 => busy=100, idle+250, iowait=max(0,-5)=0 => total=350 => 28.6%
  assert.equal(delta.perCorePercent[0], 60)
  assert.equal(delta.perCorePercent[1], 28.6)
  // 合计 busy=400 / total=850 => 47.1%
  assert.equal(delta.usagePercent, 47.1)
  assert.equal(delta.iowaitPercent, 0)
  assert.ok(delta.stealPercent > 5 && delta.stealPercent < 6)
  assert.deepEqual(delta.perCoreIds, [0, 1])

  // 热插拔核心集合变更（cpu1 离线、cpu2 上线）不得错位相减
  const hotplugged = parseProcStat([
    'cpu  1500 100 700 8800 195 10 40 100 0 0',
    'cpu0 800 50 350 4400 100 5 20 75 0 0',
    'cpu2 999999 0 0 100 0 0 0 0 0 0',
  ].join('\n'))
  assert.equal(computeCpuDelta(sample2.samples, hotplugged.samples), null)
  // 但总计行仍可算出连续整体占比
  const aggDelta = computeCpuDelta([sample2.aggregate], [hotplugged.aggregate], { includePerCore: false })
  assert.ok(aggDelta)
  assert.equal(aggDelta.perCorePercent, null)
  assert.ok(aggDelta.usagePercent > 0 && aggDelta.usagePercent < 100)
})

test('parseProcMeminfo 扣减 Shmem 并支持无 MemAvailable 时的回退估算', () => {
  const full = parseProcMeminfo([
    'MemTotal:       16000000 kB',
    'MemFree:         2000000 kB',
    'MemAvailable:   10000000 kB',
    'Buffers:          500000 kB',
    'Cached:          6000000 kB',
    'Shmem:           1000000 kB',
    'SReclaimable:     500000 kB',
    'Dirty:             10000 kB',
    'Writeback:          2000 kB',
    'SwapTotal:       4000000 kB',
    'SwapFree:        3000000 kB',
  ].join('\n'))
  assert.equal(full.totalBytes, 16_000_000 * 1024)
  assert.equal(full.availableBytes, 10_000_000 * 1024)
  assert.equal(full.usedBytes, 6_000_000 * 1024)
  assert.equal(full.usedPercent, 37.5)
  // cached = (6000000 - 1000000) + 500000 + 500000 = 6000000 kB
  assert.equal(full.cachedBytes, 6_000_000 * 1024)
  assert.equal(full.swapUsedBytes, 1_000_000 * 1024)
  assert.equal(full.swapPercent, 25)
  assert.equal(full.dirtyBytes, 10_000 * 1024)

  // 无 MemAvailable 时按 MemFree + 可回收缓存估算
  const legacy = parseProcMeminfo([
    'MemTotal:       10000 kB',
    'MemFree:         2000 kB',
    'Buffers:          500 kB',
    'Cached:          4000 kB',
    'Shmem:           1500 kB',
    'SReclaimable:     500 kB',
  ].join('\n'))
  // reclaimable = (4000 - 1500) + 500 + 500 = 3500; available = 2000 + 3500 = 5500
  assert.equal(legacy.availableBytes, 5500 * 1024)
  assert.equal(legacy.usedBytes, 4500 * 1024)
})

test('parseNumaNodeMeminfo 跨多 NUMA 节点汇总并扣减 Shmem 与脏页', () => {
  const node0 = [
    'Node 0 MemTotal:       8000 kB',
    'Node 0 MemFree:        1000 kB',
    'Node 0 FilePages:      3000 kB',
    'Node 0 Shmem:           500 kB',
    'Node 0 SReclaimable:    300 kB',
    'Node 0 Dirty:           100 kB',
    'Node 0 Writeback:        50 kB',
  ].join('\n')
  const node1 = [
    'Node 1 MemTotal:       8000 kB',
    'Node 1 MemFree:        2000 kB',
    'Node 1 FilePages:      2000 kB',
    'Node 1 Shmem:           500 kB',
    'Node 1 SReclaimable:    200 kB',
    'Node 1 Dirty:            50 kB',
    'Node 1 Writeback:         0 kB',
  ].join('\n')
  const parsed = parseNumaNodeMeminfo([node0, node1])
  assert.ok(parsed)
  assert.equal(parsed.source, 'sysfs')
  assert.equal(parsed.totalBytes, 16_000 * 1024)
  // rawFileCache = 5000 - 1000 = 4000; reclaimable = (4000 - 150 - 50) + 500 = 4300; avail = 3000 + 4300 = 7300
  assert.equal(parsed.availableBytes, 7300 * 1024)
  assert.equal(parsed.usedBytes, 8700 * 1024)
})

test('parsePsiFile 解析 some 与 full 压力行', () => {
  const memPsi = parsePsiFile([
    'some avg10=1.25 avg60=0.80 avg300=0.45 total=1234567',
    'full avg10=0.15 avg60=0.05 avg300=0.01 total=98765',
  ].join('\n'))
  assert.deepEqual(memPsi, {
    some: { avg10: 1.25, avg60: 0.8, avg300: 0.45, totalUsec: 1234567 },
    full: { avg10: 0.15, avg60: 0.05, avg300: 0.01, totalUsec: 98765 },
  })

  const cpuPsi = parsePsiFile('some avg10=3.50 avg60=2.00 avg300=1.00 total=50000\n')
  assert.equal(cpuPsi.some.avg10, 3.5)
  assert.equal(cpuPsi.full, null)
  assert.equal(parsePsiFile('garbage'), null)
})

test('cgroup v2 解析与祖先链最紧限额收敛', () => {
  assert.equal(parseProcSelfCgroupV2Path('0::/user.slice/user-1000.slice\n'), '/user.slice/user-1000.slice')
  assert.equal(parseProcSelfCgroupV2Path('1:name=systemd:/\n'), null)
  assert.equal(parseCgroupMemoryMax('max\n'), null)
  assert.equal(parseCgroupMemoryMax('1073741824\n'), 1073741824)
  assert.equal(parseCgroupCpuMax('max 100000\n'), null)
  assert.equal(parseCgroupCpuMax('150000 100000\n'), 1.5)

  const limits = resolveEffectiveCgroupLimits([
    { memoryLimitBytes: 4_000_000, memoryCurrentBytes: 2_000_000, cpuQuotaCores: 4 },
    { memoryLimitBytes: 2_000_000, memoryCurrentBytes: 1_500_000, cpuQuotaCores: 1.5 },
    { memoryLimitBytes: null, memoryCurrentBytes: null, cpuQuotaCores: null },
  ])
  assert.deepEqual(limits, {
    memoryLimitBytes: 2_000_000,
    memoryCurrentBytes: 1_500_000,
    cpuQuotaCores: 1.5,
  })

  const c1 = parseCgroupCpuStat('usage_usec 1000000\nuser_usec 700000\nsystem_usec 300000\nnr_throttled 4\n')
  const c2 = parseCgroupCpuStat('usage_usec 2000000\nuser_usec 1400000\nsystem_usec 600000\nnr_throttled 5\n')
  // 1 秒经过，2 核容量 = 2,000,000 us，消耗 1,000,000 us => 50%
  const delta = computeCgroupCpuDelta(c1, c2, 1000, 2)
  assert.equal(delta.usagePercent, 50)
  assert.equal(delta.userPercent, 35)
  assert.equal(delta.systemPercent, 15)
})

test('planDiskMountsFromMountinfo 处理八进制转义、后挂载遮蔽、major:minor 去重与容器角色标注', () => {
  const mountinfo = [
    // 根分区 259:2
    '28 1 259:2 / / rw,relatime shared:1 - ext4 /dev/nvme0n1p2 rw',
    // bind 挂载同一设备 259:2，应去重保留 /
    '29 28 259:2 /opt/bind /mnt/bind rw,relatime shared:1 - ext4 /dev/nvme0n1p2 rw',
    // 独立数据盘，挂载给容器目录
    '30 28 259:3 / /opt/dsh-container rw,relatime shared:2 - btrfs /dev/nvme1n1p1 rw',
    // 带八进制空格转义的挂载点
    '36 28 8:16 / /mnt/data\\040disk rw,relatime shared:3 - ext4 /dev/sdb1 rw',
    // btrfs 子卷挂载同一设备 259:3，root 非 /，应优先保留 root=/ 的 /opt/dsh-container
    '31 28 259:3 /@lxc /var/lib/lxc rw,relatime shared:2 - btrfs /dev/nvme1n1p1 rw',
    // /home 被后续 tmpfs 遮蔽（类似 systemd ProtectHome=tmpfs）
    '32 28 8:1 / /home rw,relatime - ext4 /dev/sda1 rw',
    '33 28 0:44 / /home rw,nosuid - tmpfs tmpfs rw',
    // 容器 overlay 子挂载必须过滤
    '34 28 0:55 / /var/lib/containers/storage/overlay/abc/merged rw - overlay overlay rw',
    // rootless Podman fuse-overlayfs 与 btrfs 容器子挂载必须过滤
    '37 28 0:56 / /home/tester/.local/share/containers/storage/overlay/def/merged rw - fuse.fuse-overlayfs fuse-overlayfs rw',
    '38 28 0:57 / /var/lib/containers/storage/btrfs/subvolumes/999 rw - btrfs /dev/nvme1n1p1 rw',
    // 独立挂在 /var/lib/containers/storage 根上的数据盘应当保留
    '40 28 8:32 / /var/lib/containers/storage rw,relatime - xfs /dev/sdc1 rw',
    // 虚拟伪文件系统过滤
    '35 28 0:21 / /proc rw - proc proc rw',
  ].join('\n')

  const planned = planDiskMountsFromMountinfo(mountinfo, [
    { path: '/opt/dsh-container/podman', role: 'Compose' },
    { path: '/opt/dsh-container/lxc/image', role: 'LXC 镜像' },
    { path: '/home/tester/.dsh-next/container-manager', role: '数据目录' },
  ])

  assert.equal(planned.length, 4)
  assert.equal(planned[0].mountPoint, '/')
  assert.deepEqual(planned[0].roles, [])
  assert.equal(planned[1].mountPoint, '/opt/dsh-container')
  assert.deepEqual(planned[1].roles, ['Compose', 'LXC 镜像'])
  assert.equal(planned[2].mountPoint, '/mnt/data disk')
  assert.equal(planned[3].mountPoint, '/var/lib/containers/storage')
  // /home 被 tmpfs 遮蔽后，数据目录不应被误归属到根分区 /
  assert.ok(!planned[0].roles.includes('数据目录'))

  const fallback = planDiskMountsFromMounts('/dev/sda1 / ext4 rw 0 0\ntmpfs /tmp tmpfs rw 0 0\n', [
    { path: '/var/lib/lxc', role: 'LXC 存储' },
  ])
  assert.equal(fallback.length, 1)
  assert.deepEqual(fallback[0].roles, ['LXC 存储'])
})

test('parseProcDiskstats 与 computeDiskIoDelta 跳过分区并检测计数器重置', () => {
  const raw1 = [
    ' 259       0 nvme0n1 100 0 2000 100 50 0 1000 50 2 500 500 0 0 0 0 0 0',
    ' 259       1 nvme0n1p1 100 0 2000 100 50 0 1000 50 0 500 500 0 0 0 0 0 0',
    '   7       0 loop0 10 0 20 1 0 0 0 0 0 1 1 0 0 0 0 0 0',
  ].join('\n')
  const raw2 = [
    ' 259       0 nvme0n1 120 0 2400 120 60 0 1200 60 1 750 800 0 0 0 0 0 0',
  ].join('\n')

  const d1 = parseProcDiskstats(raw1)
  const d2 = parseProcDiskstats(raw2)
  assert.equal(d1.length, 1)
  assert.equal(d1[0].name, 'nvme0n1')

  // 1 秒内读 400 扇区 (=204800 B/s)、写 200 扇区 (=102400 B/s)、ioMs +250ms => 25%
  const delta = computeDiskIoDelta(d1[0], d2[0], 1000)
  assert.equal(delta.readBytesPerSec, 204_800)
  assert.equal(delta.writeBytesPerSec, 102_400)
  assert.equal(delta.readIops, 20)
  assert.equal(delta.writeIops, 10)
  assert.equal(delta.busyPercent, 25)

  // 计数器回退时返回 null
  const reset = computeDiskIoDelta(d2[0], d1[0], 1000)
  assert.equal(reset.readBytesPerSec, null)
  assert.equal(reset.busyPercent, null)

  // 前面存在超过 16 个空闲 dm-* 时，后面的活跃盘与 rbd/nbd/zvol/多路径 NVMe 仍须全部解析
  const manyIdle = Array.from({ length: 18 }, (_, i) => ` 253 ${i} dm-${i} 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0`)
  manyIdle.push(
    ' 259 0 nvme0c0n1 10 0 100 5 5 0 50 2 0 7 7 0 0 0 0 0 0',
    ' 252 0 rbd0 10 0 100 5 5 0 50 2 0 7 7 0 0 0 0 0 0',
    '  43 0 nbd0 10 0 100 5 5 0 50 2 0 7 7 0 0 0 0 0 0',
    ' 230 0 zd0 10 0 100 5 5 0 50 2 0 7 7 0 0 0 0 0 0',
  )
  const parsedMany = parseProcDiskstats(manyIdle.join('\n'))
  assert.ok(parsedMany.some(d => d.name === 'nvme0c0n1'))
  assert.ok(parsedMany.some(d => d.name === 'rbd0'))
  assert.ok(parsedMany.some(d => d.name === 'nbd0'))
  assert.ok(parsedMany.some(d => d.name === 'zd0'))
})

test('selectBoundedInterfaceNames 优先物理网卡，computeNetworkRateDelta 处理重置', () => {
  const ordered = selectBoundedInterfaceNames(
    ['veth1a2b', 'lo', 'eth0', 'podman0', 'wg0', '../bad'],
    name => name === 'lo',
    4,
  )
  assert.deepEqual(ordered, ['eth0', 'wg0', 'podman0', 'veth1a2b'])

  const rate = computeNetworkRateDelta(
    { rxBytes: 1000, txBytes: 2000, timestampMs: 1000 },
    { rxBytes: 3000, txBytes: 5000, timestampMs: 2000 },
  )
  assert.deepEqual(rate, { rxBytesPerSec: 2000, txBytesPerSec: 3000 })

  const wrapped = computeNetworkRateDelta(
    { rxBytes: 5000, txBytes: 5000, timestampMs: 1000 },
    { rxBytes: 100, txBytes: 5100, timestampMs: 2000 },
  )
  assert.deepEqual(wrapped, { rxBytesPerSec: null, txBytesPerSec: null })
})

test('normalizeThermalReadings 过滤越界值并为重名传感器编号', () => {
  const sensors = normalizeThermalReadings([
    { label: 'coretemp · Package id 0', milliCelsius: 48500, maxMilliCelsius: 80000, critMilliCelsius: 100000 },
    { label: 'coretemp · Package id 0', milliCelsius: 49000 },
    { label: 'bad-cold', milliCelsius: -99000 },
    { label: 'bad-hot', milliCelsius: 250000 },
  ])
  assert.equal(sensors.length, 2)
  assert.deepEqual(sensors[0], { label: 'coretemp · Package id 0', celsius: 48.5, maxCelsius: 80, critCelsius: 100 })
  assert.equal(sensors[1].label, 'coretemp · Package id 0 #2')
  assert.equal(clampPercent(120), 100)
  assert.equal(clampPercent(-5), 0)
})

test('parseCgroupMemoryEvents 解析 cgroup v2 内存事件', () => {
  const memEv = parseCgroupMemoryEvents([
    'low 0',
    'high 12',
    'max 3',
    'oom 1',
    'oom_kill 1',
    'oom_group_kill 0',
  ].join('\n'))
  assert.deepEqual(memEv, { low: 0, high: 12, max: 3, oom: 1, oomKill: 1, oomGroupKill: 0 })
  assert.equal(parseCgroupMemoryEvents('garbage'), null)
})

test('parseProcFileNr、parseConntrackUsage 与 summarizeNetworkRates 处理正常值与边界值', () => {
  assert.deepEqual(parseProcFileNr('12800\t0\t128000\n'), { allocated: 12800, max: 128000, usedPercent: 10 })
  assert.deepEqual(parseProcFileNr('500\t0\t0\n'), { allocated: 500, max: null, usedPercent: null })
  assert.deepEqual(parseProcFileNr('12723\t0\t9223372036854775807\n'), { allocated: 12723, max: null, usedPercent: null })
  assert.equal(parseProcFileNr('bad'), null)

  assert.deepEqual(parseConntrackUsage('26214\n', '262144\n'), { count: 26214, max: 262144, usedPercent: 10 })
  assert.deepEqual(parseConntrackUsage('120\n', null), { count: 120, max: null, usedPercent: null })
  assert.equal(parseConntrackUsage(null, '262144'), null)

  // 拓扑分层 1：存在 sysfs 确认的物理网卡时，只汇总物理口（含任意自定义名称的隧道/网桥均不双计）
  const physicalSummary = summarizeNetworkRates([
    { name: 'eth0', internal: false, virtual: false, physical: true, stacked: false, linkUp: true, rxBytesPerSec: 1000, txBytesPerSec: 2000, rxErrors: 0, txErrors: 0, rxDropped: 2, txDropped: 0 },
    { name: 'custom-vpn', internal: false, virtual: false, physical: false, stacked: true, linkUp: true, rxBytesPerSec: 900, txBytesPerSec: 1800, rxErrors: 0, txErrors: 5, rxDropped: 0, txDropped: 0 },
    { name: 'custom-bridge', internal: false, virtual: false, physical: false, stacked: false, linkUp: true, rxBytesPerSec: 1000, txBytesPerSec: 2000, rxErrors: 0, txErrors: 0, rxDropped: 0, txDropped: 0 },
    { name: 'veth0', internal: false, virtual: true, physical: false, stacked: false, linkUp: true, rxBytesPerSec: 9999, txBytesPerSec: 9999, rxErrors: 0, txErrors: 0, rxDropped: 0, txDropped: 0 },
    { name: 'lo', internal: true, virtual: false, physical: false, stacked: false, linkUp: true, rxBytesPerSec: 8888, txBytesPerSec: 8888, rxErrors: 0, txErrors: 0, rxDropped: 0, txDropped: 0 },
  ])
  assert.equal(physicalSummary.rxBytesPerSec, 1000)
  assert.equal(physicalSummary.txBytesPerSec, 2000)
  assert.equal(physicalSummary.primaryCount, 1)
  assert.equal(physicalSummary.activePrimaryCount, 1)
  assert.equal(physicalSummary.totalCount, 5)
  // 异常计数仍覆盖所有接口（含隧道口）
  assert.equal(physicalSummary.errorInterfaces.length, 2)
  assert.equal(physicalSummary.errorInterfaces[0].name, 'custom-vpn')

  // 拓扑分层 2：无硬件 device（容器内）时依据 sysfs stacked 标记过滤叠加与隧道接口
  const containerSummary = summarizeNetworkRates([
    { name: 'eth0', internal: false, virtual: false, physical: false, stacked: false, linkUp: true, rxBytesPerSec: 1000, txBytesPerSec: 2000 },
    { name: 'custom-tun', internal: false, virtual: false, physical: false, stacked: true, linkUp: true, rxBytesPerSec: 500, txBytesPerSec: 300 },
    { name: 'custom-bond', internal: false, virtual: false, physical: false, stacked: true, linkUp: true, rxBytesPerSec: 1000, txBytesPerSec: 2000 },
  ])
  assert.equal(containerSummary.rxBytesPerSec, 1000)
  assert.equal(containerSummary.txBytesPerSec, 2000)
  assert.equal(containerSummary.primaryCount, 1)

  // 拓扑分层 3：仅存在隧道口作为唯一出口时，回落到该隧道口而非归零
  const tunnelOnly = summarizeNetworkRates([
    { name: 'wg0', internal: false, virtual: false, physical: false, stacked: true, linkUp: true, rxBytesPerSec: 500, txBytesPerSec: 300 },
    { name: 'lo', internal: true, virtual: false, linkUp: true, rxBytesPerSec: 100, txBytesPerSec: 100 },
  ])
  assert.equal(tunnelOnly.rxBytesPerSec, 500)
  assert.equal(tunnelOnly.txBytesPerSec, 300)
  assert.equal(tunnelOnly.primaryCount, 1)
  assert.equal(tunnelOnly.activePrimaryCount, 1)

  const uncalibrated = summarizeNetworkRates([
    { name: 'eth0', internal: false, virtual: false, linkUp: true, rxBytesPerSec: null, txBytesPerSec: null },
  ])
  assert.equal(uncalibrated.rxBytesPerSec, null)
  assert.equal(uncalibrated.txBytesPerSec, null)
})
