import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

import {
  SystemMonitorPane,
  SystemMonitorView,
  classifyPsiLevel,
  computePollBackoffMs,
  createMonitorPoller,
  formatFreqMhz,
  formatMonitorSummary,
  formatRateText,
  thermalTone,
} from '../src/client/system-monitor.js'
import { VIEWS } from '../src/client/ui.js'

const req = createRequire(import.meta.url)
const React = req('react')
const { renderToStaticMarkup } = req('react-dom/server')

const FULL_SNAPSHOT = {
  collectedAt: '2026-12-11T10:00:00.000Z',
  host: {
    hostname: 'host-01',
    osPrettyName: 'Example Linux 12',
    machineModel: 'Acme Server 100',
    kernelRelease: '6.12.0',
    kernelVersion: '#1 SMP PREEMPT',
    arch: 'x64',
    uptimeSeconds: 7200,
    timezone: 'UTC',
    environment: 'systemd',
  },
  cpu: {
    model: 'Generic x86_64 CPU',
    logicalCores: 2,
    maxSpeedMhz: 4200,
    curSpeedMhz: 2400,
    governor: 'schedutil',
    usagePercent: 42.5,
    userPercent: 30.0,
    systemPercent: 10.5,
    iowaitPercent: 1.5,
    stealPercent: 0.5,
    perCorePercent: [60, 25],
    perCoreIds: [0, 2],
    source: 'procfs',
    load: { one: 0.84, five: 0.62, fifteen: 0.51, running: 2, total: 300 },
    procsRunning: 2,
    procsBlocked: 1,
  },
  memory: {
    totalBytes: 16 * 1024 ** 3,
    availableBytes: 10 * 1024 ** 3,
    usedBytes: 6 * 1024 ** 3,
    freeBytes: 2 * 1024 ** 3,
    cachedBytes: 4 * 1024 ** 3,
    dirtyBytes: 16 * 1024 ** 2,
    usedPercent: 37.5,
    swapTotalBytes: 2 * 1024 ** 3,
    swapFreeBytes: 1.5 * 1024 ** 3,
    swapUsedBytes: 0.5 * 1024 ** 3,
    swapPercent: 25,
    source: 'procfs',
  },
  pressure: {
    cpu: { some: { avg10: 1.2, avg60: 0.8, avg300: 0.4, totalUsec: 1000 }, full: null },
    memory: { some: { avg10: 6.5, avg60: 2.1, avg300: 0.9, totalUsec: 2000 }, full: { avg10: 0.2, avg60: 0.1, avg300: 0, totalUsec: 50 } },
    io: { some: { avg10: 2.4, avg60: 1.0, avg300: 0.5, totalUsec: 3000 }, full: { avg10: 0.3, avg60: 0.1, avg300: 0, totalUsec: 80 } },
  },
  kernel: {
    ipForward: true,
    conntrack: { count: 2048, max: 262144, usedPercent: 0.8 },
    fileHandles: { allocated: 8192, max: 1048576, usedPercent: 0.8 },
  },
  cgroup: {
    memoryLimitBytes: 4 * 1024 ** 3,
    memoryCurrentBytes: 1 * 1024 ** 3,
    cpuQuotaCores: 2,
  },
  disks: [
    { mountPoint: '/', device: '/dev/sda2', fsType: 'ext4', totalBytes: 100 * 1024 ** 3, usedBytes: 35 * 1024 ** 3, availableBytes: 65 * 1024 ** 3, usedPercent: 35, roles: ['数据目录', 'Podman 存储'] },
  ],
  diskIo: [
    { name: 'sda', readBytesPerSec: 1024 * 512, writeBytesPerSec: 1024 * 256, readIops: 20, writeIops: 10, busyPercent: 12, inFlight: 1 },
  ],
  network: [
    { name: 'eth0', internal: false, virtual: false, physical: true, stacked: false, operState: 'up', linkUp: true, speedMbps: 2500, rxBytes: 10 ** 6, txBytes: 5 * 10 ** 5, rxBytesPerSec: 4096, txBytesPerSec: 2048, rxErrors: 0, txErrors: 0, rxDropped: 1, txDropped: 0 },
    { name: 'wg0', internal: false, virtual: false, physical: false, stacked: true, operState: 'unknown', linkUp: true, speedMbps: null, rxBytes: 2000, txBytes: 1000, rxBytesPerSec: 128, txBytesPerSec: 64, rxErrors: 0, txErrors: 0, rxDropped: 0, txDropped: 0 },
    { name: 'veth0', internal: false, virtual: true, physical: false, stacked: false, operState: 'up', linkUp: true, speedMbps: 10000, rxBytes: 100, txBytes: 100, rxBytesPerSec: 0, txBytesPerSec: 0, rxErrors: 0, txErrors: 0, rxDropped: 0, txDropped: 0 },
  ],
  networkSummary: {
    rxBytesPerSec: 4096,
    txBytesPerSec: 2048,
    primaryCount: 1,
    activePrimaryCount: 1,
    totalCount: 3,
    errorInterfaces: [{ name: 'eth0', errors: 0, dropped: 1 }],
  },
  thermals: [
    { label: 'sensor0 · Package', celsius: 52.3, maxCelsius: null, critCelsius: 95 },
  ],
  runtime: {
    pid: 1234,
    nodeVersion: 'v22.12.0',
    uptimeSeconds: 3600,
    rssBytes: 64 * 1024 ** 2,
    heapUsedBytes: 24 * 1024 ** 2,
    metrics: { samples: 40, bytes: 16384, intervalSeconds: 30, keepDays: 7 },
  },
}

test('顶级导航包含「系统监控」页签并保留既有运行分页', () => {
  const keys = VIEWS.map(entry => entry[0])
  assert.ok(keys.includes('monitor'), 'VIEWS 应包含 monitor')
  assert.deepEqual(
    VIEWS.find(entry => entry[0] === 'monitor'),
    ['monitor', '系统监控'],
  )
})

test('轮询退避、PSI 分级、温度阈值、网卡状态与格式化工具覆盖边界值', () => {
  assert.equal(computePollBackoffMs(5000, 0, 30000), 5000)
  assert.equal(computePollBackoffMs(5000, 1, 30000), 10000)
  assert.equal(computePollBackoffMs(5000, 2, 30000), 20000)
  assert.equal(computePollBackoffMs(5000, 5, 30000), 30000)

  assert.equal(classifyPsiLevel(null), 'none')
  assert.equal(classifyPsiLevel({ cpu: { some: { avg10: 1.2 } } }), 'ok')
  assert.equal(classifyPsiLevel({ memory: { some: { avg10: 6.5 }, full: { avg10: 0 } } }), 'warn')
  assert.equal(classifyPsiLevel({ io: { some: { avg10: 25 }, full: { avg10: 6 } } }), 'bad')

  // 低上限传感器（如 55℃ 上限）的警告区应自适应下移，而非高于 badLimit
  assert.equal(thermalTone({ celsius: 46, maxCelsius: 55, critCelsius: null }), 'warn')
  assert.equal(thermalTone({ celsius: 55, maxCelsius: 55, critCelsius: null }), 'bad')
  assert.equal(thermalTone({ celsius: 60, maxCelsius: null, critCelsius: 60 }), 'bad')
  assert.equal(thermalTone({ celsius: 40, maxCelsius: null, critCelsius: 95 }), 'on')
  assert.equal(thermalTone({ celsius: null, maxCelsius: null, critCelsius: 95 }), 'off')
  assert.equal(thermalTone(null), 'off')

  assert.equal(formatRateText(null), '—')
  assert.equal(formatRateText(1024), '1 KB/s')
  assert.equal(formatFreqMhz(3600), '3.60 GHz')
  assert.equal(formatFreqMhz(800), '800 MHz')
})

test('formatMonitorSummary 拼出完整可读中文诊断摘要', () => {
  const text = formatMonitorSummary({
    host: { hostname: 'box-01', osPrettyName: 'Example Linux 12', kernelRelease: '6.12', arch: 'x64', uptimeSeconds: 7200, environment: 'systemd' },
    cpu: { model: 'Generic CPU', logicalCores: 4, usagePercent: 22.4, load: { one: 0.5, five: 0.4, fifteen: 0.3 } },
    memory: { usedBytes: 2 * 1024 ** 3, totalBytes: 8 * 1024 ** 3, availableBytes: 6 * 1024 ** 3, usedPercent: 25, swapTotalBytes: 1024 ** 3, swapUsedBytes: 256 * 1024 ** 2, swapPercent: 25 },
    pressure: { cpu: { some: { avg10: 1.5 } }, memory: { some: { avg10: 0.2 }, full: { avg10: 0 } }, io: { some: { avg10: 0.8 }, full: { avg10: 0.1 } } },
    disks: [{ mountPoint: '/', usedBytes: 20 * 1024 ** 3, totalBytes: 100 * 1024 ** 3, availableBytes: 80 * 1024 ** 3, usedPercent: 20, roles: ['数据目录'] }],
  }, { running: 3, total: 5, nodesReady: 2, nodesTotal: 2 })

  assert.match(text, /主机：box-01 · Example Linux 12（systemd 服务）/)
  assert.match(text, /CPU：Generic CPU（4 核，当前 22\.4%/)
  assert.match(text, /Swap：/)
  assert.match(text, /PSI 压力（10s）：/)
  assert.match(text, /磁盘 \/：\[数据目录\]/)
  assert.match(text, /容器：运行中 3 \/ 共 5/)
})

test('SystemMonitorPane 首屏 SSR 渲染支持中英文且不含 undefined/NaN', () => {
  const prevDoc = globalThis.document
  try {
    globalThis.document = { documentElement: { lang: 'zh-CN' } }
    const zhHtml = renderToStaticMarkup(React.createElement(SystemMonitorPane, {
      nodes: [{ id: 'local-podman', label: '本机 Podman', kind: 'podman', available: true }],
      workloads: [{ nodeId: 'local-podman', name: 'nginx', runtime: 'podman', state: 'running' }],
    }))
    assert.match(zhHtml, /data-cm-mon/)
    assert.match(zhHtml, /正在读取宿主机内核指标/)
    assert.ok(!zhHtml.includes('undefined'))
    assert.ok(!/NaN/.test(zhHtml))

    globalThis.document = { documentElement: { lang: 'en-US' } }
    const enHtml = renderToStaticMarkup(React.createElement(SystemMonitorPane, {
      nodes: [],
      workloads: [],
    }))
    assert.match(enHtml, /Reading host kernel metrics/)
  } finally {
    globalThis.document = prevDoc
  }
})

test('SystemMonitorView 已加载态完整渲染四格遥测、非连续核心编号、趋势曲线、cgroup、内核容量与网络总览及英文切换', () => {
  const prevDoc = globalThis.document
  try {
    globalThis.document = { documentElement: { lang: 'zh-CN' } }
    const zhHtml = renderToStaticMarkup(React.createElement(SystemMonitorView, {
      snapshot: FULL_SNAPSHOT,
      showPerCore: true,
      error: '短暂超时',
      workloadSummary: { total: 4, running: 2, nodesTotal: 2, nodesReady: 2, podmanTotal: 3, lxcTotal: 1 },
      hotspots: [
        { nodeId: 'local-podman', nodeLabel: '本机 Podman', nodeKind: 'podman', name: 'caddy', cpuPercent: 18.4, memUsed: 128 * 1024 ** 2, memLimit: 512 * 1024 ** 2, memPercent: 25, pids: 12, oomKills: 1, cpuThrottledCount: 4 },
      ],
      hostHistory: {
        // 包含 null 缺口，不应被 Number(null) 折成 0
        series: [
          { load: null, memPercent: 30, cpuPercent: 20 },
          { load: 0.7, memPercent: 35, cpuPercent: 38 },
          { load: 0.9, memPercent: null, cpuPercent: 44 },
        ],
      },
      activeMinutes: 60,
      onOpenHostNet: () => {},
    }))
    assert.match(zhHtml, /host-01/)
    assert.match(zhHtml, /42\.5/)
    assert.match(zhHtml, /C0/)
    assert.match(zhHtml, /C2/)
    assert.match(zhHtml, /轻微等待/)
    assert.match(zhHtml, /cgroup 限额：内存 1 GB \/ 4 GB · CPU 2 核/)
    assert.match(zhHtml, /Podman 存储/)
    assert.match(zhHtml, /sda/)
    assert.match(zhHtml, /caddy/)
    assert.match(zhHtml, /OOM ×1/)
    assert.match(zhHtml, /限流 4/)
    assert.match(zhHtml, /内核容量与网络总览/)
    assert.match(zhHtml, /2048 \/ 262144/)
    assert.match(zhHtml, /eth0/)
    assert.match(zhHtml, /累计丢包 1/)
    assert.match(zhHtml, /data-cm-mon-errlist=""><div data-cm-mon-krow=""><span data-cm-dot="" data-off=""><\/span>/)
    assert.match(zhHtml, /管理网卡 →/)
    assert.match(zhHtml, /防火墙 →/)
    assert.match(zhHtml, /临界 95℃/)
    assert.match(zhHtml, /刷新受阻，正在退避重试：/)
    assert.ok(!zhHtml.includes('undefined'))
    assert.ok(!/NaN/.test(zhHtml))

    // 英文模式下所有核心标题、按钮与状态标签均完成本地化
    globalThis.document = { documentElement: { lang: 'en-US' } }
    const enHtml = renderToStaticMarkup(React.createElement(SystemMonitorView, {
      snapshot: FULL_SNAPSHOT,
      workloadSummary: { total: 2, running: 1, nodesTotal: 1, nodesReady: 1, podmanTotal: 2, lxcTotal: 0 },
      hotspots: [],
      onOpenHostNet: () => {},
    }))
    assert.match(enHtml, /systemd service/)
    assert.match(enHtml, /Kernel pressure \(PSI\)/)
    assert.match(enHtml, /Mild stall/)
    assert.match(enHtml, /Storage mounts &amp; disk I\/O/)
    assert.match(enHtml, /Container resource hotspots/)
    assert.match(enHtml, /Kernel capacity &amp; network summary/)
    assert.match(enHtml, /Manage NICs →/)
    assert.match(enHtml, /Netfilter conntrack/)
    assert.match(enHtml, /Hardware thermals/)
    assert.match(enHtml, /Cumulative drops 1/)
    assert.match(enHtml, /Host &amp; plugin runtime details/)
    assert.ok(!enHtml.includes('undefined'))
    assert.ok(!/NaN/.test(enHtml))

    // 缺少服务端 networkSummary 时，客户端兜底聚合也应排除 stacked/virtual 接口避免双计
    globalThis.document = { documentElement: { lang: 'zh-CN' } }
    const fallbackHtml = renderToStaticMarkup(React.createElement(SystemMonitorView, {
      snapshot: { ...FULL_SNAPSHOT, networkSummary: null },
      workloadSummary: { total: 1, running: 1, nodesTotal: 1, nodesReady: 1, podmanTotal: 1, lxcTotal: 0 },
      hotspots: [],
    }))
    assert.match(fallbackHtml, /活动 1\/1 · 共 3 口/)
    assert.match(fallbackHtml, /↓ 4 KB\/s\s+↑ 2 KB\/s/)
  } finally {
    globalThis.document = prevDoc
  }
})

function createFakeScheduler() {
  let nextId = 1
  const pending = new Map()
  const history = []
  return {
    pending,
    history,
    schedule(fn, delayMs) {
      const id = nextId++
      pending.set(id, { fn, delayMs })
      history.push({ id, delayMs })
      return id
    },
    cancelSchedule(id) {
      pending.delete(id)
    },
    fireNext() {
      const first = pending.entries().next()
      if (first.done) return false
      const [id, entry] = first.value
      pending.delete(id)
      entry.fn()
      return true
    },
  }
}

async function flushMicrotasks() {
  for (let index = 0; index < 4; index += 1) {
    await Promise.resolve()
  }
}

test('createMonitorPoller 在页面隐藏时取消待执行定时器、阻止后台轮询，切回前台按实时状态恢复', async () => {
  let hidden = false
  const scheduler = createFakeScheduler()
  const calls = []
  const poller = createMonitorPoller({
    fetchSnapshot: async (force, _signal, showSpin) => {
      calls.push({ force, showSpin })
      return { cpu: { usagePercent: 20 } }
    },
    isHidden: () => hidden,
    schedule: scheduler.schedule,
    cancelSchedule: scheduler.cancelSchedule,
    baseMs: 5000,
    warmupMs: 650,
  })

  poller.start()
  await flushMicrotasks()
  assert.equal(calls.length, 1)
  assert.equal(scheduler.pending.size, 1)
  assert.equal(scheduler.history[0].delayMs, 5000)

  // 切到后台标签页：已排期的定时器立即取消，不再打任何 /system 请求
  hidden = true
  poller.handleVisibilityChange()
  assert.equal(scheduler.pending.size, 0)

  // 切回前台标签页：实时刷新开启时立即补采一次并恢复排期
  hidden = false
  poller.handleVisibilityChange()
  await flushMicrotasks()
  assert.equal(calls.length, 2)
  assert.equal(scheduler.pending.size, 1)

  // 竞态兜底：即使未收到 visibilitychange、定时器触发时发现页面已隐藏，也不发请求
  hidden = true
  assert.equal(scheduler.fireNext(), true)
  await flushMicrotasks()
  assert.equal(calls.length, 2)
  assert.equal(scheduler.pending.size, 0)

  // 暂停刷新时切回前台不自动轮询
  poller.setLive(false)
  hidden = false
  poller.handleVisibilityChange()
  await flushMicrotasks()
  assert.equal(calls.length, 2)
  assert.equal(scheduler.pending.size, 0)

  poller.dispose()
})

test('createMonitorPoller 在后台挂载、暂停/恢复、手动强刷、预热上限、失败退避与销毁时保持一致', async () => {
  let hidden = true
  const scheduler = createFakeScheduler()
  const calls = []
  const warmupStates = []
  let nextResponse = { cpu: { usagePercent: null } }

  const poller = createMonitorPoller({
    fetchSnapshot: async (force, signal, showSpin) => {
      calls.push({ force, showSpin, aborted: () => Boolean(signal && signal.aborted) })
      return typeof nextResponse === 'function' ? nextResponse() : nextResponse
    },
    onWarmupDone: value => warmupStates.push(value),
    isHidden: () => hidden,
    schedule: scheduler.schedule,
    cancelSchedule: scheduler.cancelSchedule,
    baseMs: 5000,
    warmupMs: 650,
    maxBackoffMs: 30000,
    maxWarmupRounds: 2,
  })

  // 后台标签页挂载：不立刻发请求
  poller.start()
  await flushMicrotasks()
  assert.equal(calls.length, 0)

  // 切到前台：首采 usagePercent=null，进入快速预热排期（650ms）
  hidden = false
  poller.handleVisibilityChange()
  await flushMicrotasks()
  assert.equal(calls.length, 1)
  assert.equal(scheduler.history.at(-1).delayMs, 650)

  // 预热尚未触发就切到后台：取消定时且不消耗预热次数
  hidden = true
  poller.handleVisibilityChange()
  assert.equal(scheduler.pending.size, 0)

  // 切回前台，走完 2 轮预热仍为 null 后标记 warmupDone=true 并切回 5000ms
  hidden = false
  poller.handleVisibilityChange()
  await flushMicrotasks()
  assert.equal(scheduler.history.at(-1).delayMs, 650)

  scheduler.fireNext()
  await flushMicrotasks()
  assert.equal(calls.at(-1).force, true)
  assert.equal(scheduler.history.at(-1).delayMs, 650)

  scheduler.fireNext()
  await flushMicrotasks()
  assert.equal(warmupStates.at(-1), true)
  assert.equal(scheduler.history.at(-1).delayMs, 5000)

  // 连续失败按指数退避：10s -> 20s，成功后重置为 5s 且清零 warmupDone
  nextResponse = null
  scheduler.fireNext()
  await flushMicrotasks()
  assert.equal(scheduler.history.at(-1).delayMs, 10000)

  scheduler.fireNext()
  await flushMicrotasks()
  assert.equal(scheduler.history.at(-1).delayMs, 20000)

  nextResponse = { cpu: { usagePercent: 31.4 } }
  scheduler.fireNext()
  await flushMicrotasks()
  assert.equal(warmupStates.at(-1), false)
  assert.equal(scheduler.history.at(-1).delayMs, 5000)

  // 暂停实时刷新：清掉定时器且不额外补发请求；手动刷新可运行但不会重启自动轮询
  const beforePauseCount = calls.length
  poller.setLive(false)
  assert.equal(scheduler.pending.size, 0)
  assert.equal(calls.length, beforePauseCount)

  await poller.refreshManual()
  assert.equal(calls.length, beforePauseCount + 1)
  assert.equal(calls.at(-1).force, true)
  assert.equal(calls.at(-1).showSpin, true)
  assert.equal(scheduler.pending.size, 0)

  // 恢复实时刷新立即采样，dispose 会中止在途请求并清空定时
  let resolveSlow
  nextResponse = () => new Promise((resolve) => { resolveSlow = resolve })
  poller.setLive(true)
  assert.equal(calls.length, beforePauseCount + 2)
  const inFlight = calls.at(-1)
  assert.equal(inFlight.aborted(), false)

  poller.dispose()
  assert.equal(inFlight.aborted(), true)
  assert.equal(scheduler.pending.size, 0)
  resolveSlow({ cpu: { usagePercent: 10 } })
  await flushMicrotasks()
  assert.equal(scheduler.pending.size, 0)
})

test('createMonitorPoller 捕获 fetch 异常进入退避、处理缺失 CPU 指标、保持 setLive 幂等与后台挂载首采', async () => {
  const rejections = []
  const onRejection = reason => rejections.push(reason)
  process.on('unhandledRejection', onRejection)
  try {
    // 1. fetchSnapshot 抛错不产生未处理拒绝，并按退避重新排期
    const s1 = createFakeScheduler()
    const p1 = createMonitorPoller({
      fetchSnapshot: async () => { throw new Error('network down') },
      isHidden: () => false,
      schedule: s1.schedule,
      cancelSchedule: s1.cancelSchedule,
      baseMs: 5000,
    })
    p1.start()
    await flushMicrotasks()
    assert.equal(rejections.length, 0)
    assert.equal(s1.history.at(-1).delayMs, 10000)
    p1.dispose()

    // 2. usagePercent 为 undefined 走完预热上限后结束采样态；缺少 cpu 字段直接结束预热
    const s2 = createFakeScheduler()
    const warmupLog = []
    let payload = { cpu: {} }
    const p2 = createMonitorPoller({
      fetchSnapshot: async () => payload,
      onWarmupDone: value => warmupLog.push(value),
      isHidden: () => false,
      schedule: s2.schedule,
      cancelSchedule: s2.cancelSchedule,
      baseMs: 5000,
      warmupMs: 650,
      maxWarmupRounds: 1,
    })
    p2.start()
    await flushMicrotasks()
    assert.equal(s2.history.at(-1).delayMs, 650)
    s2.fireNext()
    await flushMicrotasks()
    assert.equal(warmupLog.at(-1), true)
    assert.equal(s2.history.at(-1).delayMs, 5000)

    payload = {}
    s2.fireNext()
    await flushMicrotasks()
    assert.equal(warmupLog.at(-1), true)
    p2.dispose()

    // 3. setLive 重复传相同状态不重复触发请求
    const s3 = createFakeScheduler()
    let calls = 0
    const p3 = createMonitorPoller({
      fetchSnapshot: async () => { calls += 1; return { cpu: { usagePercent: 12 } } },
      isHidden: () => false,
      schedule: s3.schedule,
      cancelSchedule: s3.cancelSchedule,
      baseMs: 5000,
    })
    p3.start()
    await flushMicrotasks()
    p3.setLive(true)
    await flushMicrotasks()
    assert.equal(calls, 1)
    p3.dispose()

    // 4. 后台挂载且初始暂停时，首次切回前台补采一次首屏但不启动周期轮询
    let hidden = true
    const s4 = createFakeScheduler()
    let hiddenCalls = 0
    const p4 = createMonitorPoller({
      initialLive: false,
      fetchSnapshot: async () => { hiddenCalls += 1; return { cpu: { usagePercent: 18 } } },
      isHidden: () => hidden,
      schedule: s4.schedule,
      cancelSchedule: s4.cancelSchedule,
      baseMs: 5000,
    })
    p4.start()
    await flushMicrotasks()
    assert.equal(hiddenCalls, 0)
    hidden = false
    p4.handleVisibilityChange()
    await flushMicrotasks()
    assert.equal(hiddenCalls, 1)
    assert.equal(s4.pending.size, 0)
    p4.dispose()

    // 5. 无 AbortController 环境下按序号忽略过期响应，避免旧请求覆盖排期
    const s5 = createFakeScheduler()
    const resolvers = []
    const p5 = createMonitorPoller({
      createAbortController: () => null,
      fetchSnapshot: () => new Promise(resolve => resolvers.push(resolve)),
      isHidden: () => false,
      schedule: s5.schedule,
      cancelSchedule: s5.cancelSchedule,
      baseMs: 5000,
    })
    p5.start()
    const manualPromise = p5.refreshManual()
    assert.equal(resolvers.length, 2)
    resolvers[0]({ cpu: { usagePercent: 1 } })
    await flushMicrotasks()
    assert.equal(s5.pending.size, 0)
    resolvers[1]({ cpu: { usagePercent: 2 } })
    await manualPromise
    assert.equal(s5.pending.size, 1)
    p5.dispose()
  } finally {
    process.off('unhandledRejection', onRejection)
  }
})

test('SystemMonitorView 在暂停或预热完成后不再把块设备 IO 卡在「采样中」，并渲染 file-nr 不限与容器内存受压信号', () => {
  const prevDoc = globalThis.document
  try {
    globalThis.document = { documentElement: { lang: 'zh-CN' } }
    const html = renderToStaticMarkup(React.createElement(SystemMonitorView, {
      snapshot: {
        ...FULL_SNAPSHOT,
        cpu: { ...FULL_SNAPSHOT.cpu, usagePercent: null },
        kernel: {
          ipForward: true,
          conntrack: { count: 100, max: 65536, usedPercent: 0.2 },
          fileHandles: { allocated: 12500, max: null, usedPercent: null },
        },
        diskIo: [{ name: 'sda', readBytesPerSec: null, writeBytesPerSec: null, busyPercent: null, inFlight: 0 }],
      },
      hotspots: [{
        nodeId: 'local-lxc',
        nodeLabel: '本机 LXC',
        nodeKind: 'lxc',
        name: 'worker-1',
        cpuPercent: 12.5,
        memUsed: 256 * 1024 * 1024,
        memLimit: 512 * 1024 * 1024,
        memPercent: 50,
        oomKills: 0,
        memHighEvents: 5,
        cpuThrottledCount: 0,
      }],
      liveRefresh: false,
      warmupDone: true,
    }))
    assert.ok(!html.includes('采样中'))
    assert.match(html, /12500 \/ 不限/)
    assert.match(html, /内存受压/)
  } finally {
    globalThis.document = prevDoc
  }
})

test('SystemMonitorPane 在 React.StrictMode 下可安全渲染且不含异常占位值', () => {
  const prevDoc = globalThis.document
  try {
    globalThis.document = { documentElement: { lang: 'zh-CN' } }
    const html = renderToStaticMarkup(
      React.createElement(React.StrictMode, null, React.createElement(SystemMonitorPane, {
        nodes: [],
        workloads: [],
      })),
    )
    assert.match(html, /data-cm-mon/)
    assert.ok(!html.includes('undefined'))
    assert.ok(!/NaN/.test(html))
  } finally {
    globalThis.document = prevDoc
  }
})
