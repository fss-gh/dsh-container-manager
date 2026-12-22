import React from 'react'
import { h, jget, t } from './runtime.js'
import { copyText, formatUptime, jobClock, sizeText } from './format.js'
import { Dot, Glyph, HostSpark, Meter, kv } from './ui.js'

const LIVE_POLL_MS = 5_000
const MAX_BACKOFF_MS = 30_000
const WARMUP_DELAY_MS = 650
const MAX_WARMUP_ROUNDS = 2
const THERMAL_WARN_C = 65
const THERMAL_BAD_C = 80
const PSI_WARN_PERCENT = 5
const PSI_BAD_PERCENT = 20
const PSI_FULL_BAD_PERCENT = 5
const MAX_HOTSPOT_ROWS = 8

const ENV_LABELS = {
  host: '宿主机',
  systemd: 'systemd 服务',
  podman: 'Podman 容器内',
  docker: 'Docker 容器内',
  container: '容器内',
}

export function computePollBackoffMs(baseMs, failures, maxMs = MAX_BACKOFF_MS) {
  const count = Math.max(0, Math.floor(Number(failures) || 0))
  if (count === 0) return baseMs
  return Math.min(maxMs, baseMs * (2 ** Math.min(count, 4)))
}

/**
 * 系统监控轮询控制器：管理预热补采、失败指数退避、暂停/恢复、页面可见性挂起与请求中止。
 */
export function createMonitorPoller(options) {
  const opts = options || {}
  const fetchSnapshot = opts.fetchSnapshot
  const onWarmupDone = opts.onWarmupDone
  const isHidden = opts.isHidden || (() => typeof document !== 'undefined' && Boolean(document.hidden))
  const schedule = opts.schedule || ((fn, delayMs) => setTimeout(fn, delayMs))
  const cancelSchedule = opts.cancelSchedule || ((id) => clearTimeout(id))
  const createAbortController = opts.createAbortController || (() => (typeof AbortController === 'function' ? new AbortController() : null))
  const baseMs = opts.baseMs ?? LIVE_POLL_MS
  const warmupMs = opts.warmupMs ?? WARMUP_DELAY_MS
  const maxBackoffMs = opts.maxBackoffMs ?? MAX_BACKOFF_MS
  const maxWarmupRounds = opts.maxWarmupRounds ?? MAX_WARMUP_ROUNDS

  let disposed = false
  let live = opts.initialLive !== false
  let pendingInitial = false
  let pollSeq = 0
  let timer = null
  let controller = null
  let warmupRounds = 0
  let failures = 0

  const clearTimer = () => {
    if (timer !== null) {
      cancelSchedule(timer)
      timer = null
    }
  }

  const poll = async (force, showSpin, { manual = false } = {}) => {
    if (disposed) return null
    if (!manual && isHidden()) {
      clearTimer()
      return null
    }
    pendingInitial = false
    clearTimer()
    if (controller) controller.abort()
    const seq = ++pollSeq
    const current = createAbortController()
    controller = current
    let data = null
    try {
      data = await fetchSnapshot(force, current ? current.signal : undefined, showSpin)
    } catch {
      data = null
    } finally {
      if (controller === current) controller = null
    }
    if (disposed || (current && current.signal.aborted) || seq !== pollSeq) return null

    if (data) {
      failures = 0
      const hasCpuSample = Boolean(
        data.cpu
        && data.cpu.usagePercent !== null
        && data.cpu.usagePercent !== undefined,
      )
      if (hasCpuSample) {
        warmupRounds = 0
        if (onWarmupDone) onWarmupDone(false)
      } else if (!data.cpu || warmupRounds >= maxWarmupRounds) {
        if (onWarmupDone) onWarmupDone(true)
      }
    } else {
      failures += 1
    }

    if (!live || isHidden()) return data

    // 首次打开尚未拿到 CPU/IO 差值基线时，快速补采一次（约 650ms），避免干等 5 秒
    const needsWarmup = Boolean(
      data
      && data.cpu
      && (data.cpu.usagePercent === null || data.cpu.usagePercent === undefined)
      && warmupRounds < maxWarmupRounds,
    )
    const delay = needsWarmup
      ? warmupMs
      : computePollBackoffMs(baseMs, failures, maxBackoffMs)
    clearTimer()
    timer = schedule(() => {
      timer = null
      if (disposed || !live || isHidden()) return
      if (needsWarmup) warmupRounds += 1
      void poll(needsWarmup, false)
    }, delay)
    return data
  }

  return {
    start() {
      if (disposed) return
      if (isHidden()) {
        pendingInitial = true
        return
      }
      pendingInitial = false
      void poll(false, false)
    },
    setLive(nextLive) {
      const normalized = Boolean(nextLive)
      if (normalized === live) return
      live = normalized
      if (!live) {
        // 暂停刷新时仅清掉后续定时器，不额外补打一次请求
        clearTimer()
        return
      }
      if (!disposed && !isHidden()) {
        pendingInitial = false
        void poll(false, false)
      }
    },
    refreshManual() {
      if (disposed) return Promise.resolve(null)
      return poll(true, true, { manual: true })
    },
    handleVisibilityChange() {
      if (disposed) return
      if (isHidden()) {
        clearTimer()
        return
      }
      if (live || pendingInitial) {
        pendingInitial = false
        void poll(false, false)
      }
    },
    dispose() {
      disposed = true
      pendingInitial = false
      clearTimer()
      if (controller) {
        controller.abort()
        controller = null
      }
    },
  }
}

export function formatRateText(bytesPerSec) {
  if (bytesPerSec === null || bytesPerSec === undefined || !Number.isFinite(Number(bytesPerSec))) return '—'
  return sizeText(Number(bytesPerSec)) + '/s'
}

export function formatFreqMhz(mhz) {
  const value = Number(mhz)
  if (!Number.isFinite(value) || value <= 0) return ''
  return value >= 1000 ? (value / 1000).toFixed(2) + ' GHz' : Math.round(value) + ' MHz'
}

export function classifyPsiLevel(pressure) {
  if (!pressure || (!pressure.cpu && !pressure.memory && !pressure.io)) return 'none'
  const someValues = [
    pressure.cpu && pressure.cpu.some ? pressure.cpu.some.avg10 : 0,
    pressure.memory && pressure.memory.some ? pressure.memory.some.avg10 : 0,
    pressure.io && pressure.io.some ? pressure.io.some.avg10 : 0,
  ].map(Number).filter(Number.isFinite)
  const fullValues = [
    pressure.memory && pressure.memory.full ? pressure.memory.full.avg10 : 0,
    pressure.io && pressure.io.full ? pressure.io.full.avg10 : 0,
  ].map(Number).filter(Number.isFinite)
  const maxSome = someValues.length ? Math.max(...someValues) : 0
  const maxFull = fullValues.length ? Math.max(...fullValues) : 0
  if (maxSome >= PSI_BAD_PERCENT || maxFull >= PSI_FULL_BAD_PERCENT) return 'bad'
  if (maxSome >= PSI_WARN_PERCENT || maxFull >= 1) return 'warn'
  return 'ok'
}

export function thermalTone(sensor) {
  if (!sensor || sensor.celsius === null || sensor.celsius === undefined) return 'off'
  const value = Number(sensor.celsius)
  if (!Number.isFinite(value)) return 'off'
  const maxVal = sensor && sensor.maxCelsius !== null && sensor.maxCelsius !== undefined ? Number(sensor.maxCelsius) : NaN
  const critVal = sensor && sensor.critCelsius !== null && sensor.critCelsius !== undefined ? Number(sensor.critCelsius) : NaN
  const hwLimit = Number.isFinite(maxVal) && maxVal > 0
    ? maxVal
    : (Number.isFinite(critVal) && critVal > 0 ? critVal : null)
  const badLimit = hwLimit !== null ? Math.min(THERMAL_BAD_C, hwLimit) : THERMAL_BAD_C
  const warnLimit = Math.min(THERMAL_WARN_C, Math.max(0, badLimit - 10))
  if (value >= badLimit) return 'bad'
  if (value >= warnLimit) return 'warn'
  return 'on'
}

const VIRTUAL_IFACE_PATTERN = /^(?:veth|podman|cni-podman|docker|br-|virbr|lxcbr|cni|flannel|cali|kube|dummy|tunl|sit|ip6tnl)/i

function summarizeNetworkFallback(network) {
  const list = Array.isArray(network) ? network : []
  const candidates = []
  const errorInterfaces = []
  for (const iface of list) {
    if (!iface || !iface.name) continue
    const isVirtual = Boolean(iface.virtual) || VIRTUAL_IFACE_PATTERN.test(iface.name)
    const errors = (Number(iface.rxErrors) || 0) + (Number(iface.txErrors) || 0)
    const dropped = (Number(iface.rxDropped) || 0) + (Number(iface.txDropped) || 0)
    if (errors > 0 || dropped > 0) errorInterfaces.push({ name: iface.name, errors, dropped })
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
  errorInterfaces.sort((a, b) => (b.errors + b.dropped) - (a.errors + a.dropped))
  return {
    rxBytesPerSec: hasRate ? rxSum : null,
    txBytesPerSec: hasRate ? txSum : null,
    primaryCount: aggregateSet.length,
    activePrimaryCount,
    totalCount: list.length,
    errorInterfaces: errorInterfaces.slice(0, 6),
  }
}

function extractNumericSeries(list, pick) {
  const out = []
  for (const item of Array.isArray(list) ? list : []) {
    if (!item) continue
    const raw = pick(item)
    if (raw === null || raw === undefined || raw === '') continue
    const num = Number(raw)
    if (Number.isFinite(num)) out.push(num)
  }
  return out
}

function peakOf(series) {
  let max = -Infinity
  for (const value of series) {
    if (value > max) max = value
  }
  return max
}

export function formatMonitorSummary(snapshot, workloadSummary) {
  if (!snapshot) return ''
  const host = snapshot.host || {}
  const cpu = snapshot.cpu || {}
  const mem = snapshot.memory || {}
  const load = cpu.load || {}
  const lines = [
    '主机：' + (host.hostname || '—') + ' · ' + (host.osPrettyName || '—') + '（' + (ENV_LABELS[host.environment] || host.environment || '宿主机') + '）',
    '内核：' + (host.kernelRelease || '—') + ' · ' + (host.arch || '—') + (host.uptimeSeconds ? ' · 已运行 ' + formatUptime(host.uptimeSeconds) : ''),
    'CPU：' + (cpu.model || '—') + '（' + (cpu.logicalCores || '?') + ' 核'
      + (cpu.usagePercent !== null && cpu.usagePercent !== undefined ? '，当前 ' + cpu.usagePercent.toFixed(1) + '%' : '')
      + '；负载 ' + Number(load.one || 0).toFixed(2) + ' / ' + Number(load.five || 0).toFixed(2) + ' / ' + Number(load.fifteen || 0).toFixed(2) + '）',
    '内存：' + sizeText(mem.usedBytes) + ' / ' + sizeText(mem.totalBytes) + '（' + Number(mem.usedPercent || 0).toFixed(1) + '%，可用 ' + sizeText(mem.availableBytes) + '）',
  ]
  if (mem.swapTotalBytes > 0) {
    lines.push('Swap：' + sizeText(mem.swapUsedBytes) + ' / ' + sizeText(mem.swapTotalBytes) + '（' + Number(mem.swapPercent || 0).toFixed(1) + '%）')
  }
  if (snapshot.pressure) {
    const p = snapshot.pressure
    const parts = []
    if (p.cpu && p.cpu.some) parts.push('CPU some=' + p.cpu.some.avg10 + '%')
    if (p.memory && p.memory.some) parts.push('内存 some=' + p.memory.some.avg10 + '%' + (p.memory.full ? '/full=' + p.memory.full.avg10 + '%' : ''))
    if (p.io && p.io.some) parts.push('IO some=' + p.io.some.avg10 + '%' + (p.io.full ? '/full=' + p.io.full.avg10 + '%' : ''))
    if (parts.length > 0) lines.push('PSI 压力（10s）：' + parts.join(' · '))
  }
  if (snapshot.kernel) {
    const k = snapshot.kernel
    const kParts = []
    if (k.conntrack) {
      kParts.push('conntrack ' + k.conntrack.count + (k.conntrack.max ? '/' + k.conntrack.max + '（' + k.conntrack.usedPercent + '%）' : ''))
    }
    if (k.fileHandles) {
      kParts.push('文件句柄 ' + k.fileHandles.allocated + (k.fileHandles.max ? '/' + k.fileHandles.max : ' / 不限'))
    }
    if (k.ipForward !== null && k.ipForward !== undefined) {
      kParts.push('IPv4 转发 ' + (k.ipForward ? '已开启' : '未开启'))
    }
    if (kParts.length > 0) lines.push('内核容量：' + kParts.join(' · '))
  }
  const netSummary = snapshot.networkSummary || summarizeNetworkFallback(snapshot.network)
  if (netSummary.primaryCount > 0) {
    lines.push('网络总吞吐：↓ ' + formatRateText(netSummary.rxBytesPerSec) + '  ↑ ' + formatRateText(netSummary.txBytesPerSec)
      + '（活动主口 ' + netSummary.activePrimaryCount + '/' + netSummary.primaryCount + '）')
  }
  for (const disk of (snapshot.disks || []).slice(0, 8)) {
    const roleText = disk.roles && disk.roles.length > 0 ? '[' + disk.roles.join(',') + '] ' : ''
    lines.push('磁盘 ' + disk.mountPoint + '：' + roleText + sizeText(disk.usedBytes) + ' / ' + sizeText(disk.totalBytes)
      + '（' + Number(disk.usedPercent || 0).toFixed(1) + '%，剩余 ' + sizeText(disk.availableBytes) + '）')
  }
  if (workloadSummary) {
    lines.push('容器：运行中 ' + workloadSummary.running + ' / 共 ' + workloadSummary.total + '（可用节点 ' + workloadSummary.nodesReady + '/' + workloadSummary.nodesTotal + '）')
  }
  return lines.join('\n')
}

export function collectHotspots(liveByNode, nodes, sortBy) {
  const nodeMap = new Map()
  for (const node of Array.isArray(nodes) ? nodes : []) nodeMap.set(node.id, node)
  const items = []
  if (liveByNode && typeof liveByNode.entries === 'function') {
    for (const [nodeId, entry] of liveByNode.entries()) {
      const node = nodeMap.get(nodeId)
      const rows = entry && Array.isArray(entry.rows) ? entry.rows : []
      for (const row of rows) {
        if (!row || !row.name) continue
        items.push({
          nodeId,
          nodeLabel: node ? node.label : nodeId,
          nodeKind: node ? node.kind : 'podman',
          name: row.name,
          cpuPercent: Number(row.cpuPercent) || 0,
          memUsed: Number(row.memUsed) || 0,
          memLimit: Number(row.memLimit) || 0,
          memPercent: Number(row.memPercent) || 0,
          pids: Number(row.pids) || 0,
          oomKills: Number(row.oomKills) || 0,
          memHighEvents: Number(row.memHighEvents) || 0,
          cpuThrottledCount: Number(row.cpuThrottledCount) || 0,
        })
      }
    }
  }
  return items
    .sort((left, right) => {
      if (sortBy === 'mem') {
        const diff = right.memUsed - left.memUsed
        return diff !== 0 ? diff : right.cpuPercent - left.cpuPercent
      }
      const diff = right.cpuPercent - left.cpuPercent
      return diff !== 0 ? diff : right.memUsed - left.memUsed
    })
    .slice(0, MAX_HOTSPOT_ROWS)
}

function renderPsiRow(label, entry, hideFull) {
  if (!entry || !entry.some) {
    return h('div', { key: label, 'data-cm-mon-psirow': '' },
      h('span', { 'data-cm-dim': '' }, label),
      h('span', { 'data-cm-dim': '' }, '—'))
  }
  const some = entry.some
  const full = !hideFull && entry.full ? entry.full : null
  return h('div', { key: label, 'data-cm-mon-psirow': '' },
    h('span', { 'data-cm-mon-psilabel': '' }, label),
    h('span', { 'data-cm-mono': '', 'data-cm-mon-psival': '' },
      'some ', Number(some.avg10).toFixed(1), '% / ', Number(some.avg60).toFixed(1), '%',
      full ? ' · full ' + Number(full.avg10).toFixed(1) + '%' : ''))
}

/**
 * 系统监控纯展示视图：接收已归一化快照与交互回调，零副作用，便于独立渲染与回归验证。
 */
export function SystemMonitorView(props) {
  const {
    snapshot,
    loading,
    refreshing,
    error,
    liveRefresh,
    warmupDone,
    showPerCore,
    hotspotSort,
    workloadSummary,
    hotspots,
    hostHistory,
    activeMinutes,
    onToggleLive,
    onRefresh,
    onCopySummary,
    onTogglePerCore,
    onChangeHotspotSort,
    onChangeMinutes,
    onOpenWorkload,
    onOpenHostNet,
  } = props || {}
  const isLive = liveRefresh !== false
  const sortMode = hotspotSort || 'cpu'
  const summary = workloadSummary || { total: 0, running: 0, nodesTotal: 0, nodesReady: 0, podmanTotal: 0, lxcTotal: 0 }
  const hotspotRows = Array.isArray(hotspots) ? hotspots : []
  const minutes = Number(activeMinutes) || 60

  if (loading && !snapshot) {
    return h('div', { 'data-cm-mon': '' },
      h('div', { 'data-cm-card': '' },
        h('div', { 'data-cm-dim': '' }, '正在读取宿主机内核指标…'),
        h('div', { 'data-cm-skeleton': '' }, h('div', { key: 'a' }), h('div', { key: 'b' }))))
  }

  if (!snapshot) {
    return h('div', { 'data-cm-mon': '' },
      h('div', { 'data-cm-card': '' },
        h('div', { 'data-cm-warn': '' }, '读不到宿主机监控数据：', error || '未知错误'),
        h('div', { 'data-cm-actions': '', style: { marginTop: 'var(--cm-s3)' } },
          h('button', { 'data-cm-btn': '', 'data-primary': '', onClick: onRefresh }, '重试'))))
  }

  const host = snapshot.host || {}
  const cpu = snapshot.cpu || {}
  const mem = snapshot.memory || {}
  const load = cpu.load || {}
  const pressure = snapshot.pressure || null
  const kernel = snapshot.kernel || null
  const cgroup = snapshot.cgroup || null
  const disks = Array.isArray(snapshot.disks) ? snapshot.disks : []
  const diskIo = Array.isArray(snapshot.diskIo) ? snapshot.diskIo : []
  const network = Array.isArray(snapshot.network) ? snapshot.network : []
  const netSummary = snapshot.networkSummary || summarizeNetworkFallback(network)
  const thermals = Array.isArray(snapshot.thermals) ? snapshot.thermals : []
  const runtimeInfo = snapshot.runtime || {}

  const cpuReady = cpu.usagePercent !== null && cpu.usagePercent !== undefined
  const cpuVal = cpuReady
    ? Number(cpu.usagePercent).toFixed(1)
    : (warmupDone || !isLive ? '—' : '采样中')
  const cpuDetailParts = []
  if (cpu.userPercent !== null && cpu.userPercent !== undefined) cpuDetailParts.push('用户 ' + Number(cpu.userPercent).toFixed(1) + '%')
  if (cpu.systemPercent !== null && cpu.systemPercent !== undefined) cpuDetailParts.push('内核 ' + Number(cpu.systemPercent).toFixed(1) + '%')
  if (cpu.iowaitPercent !== null && cpu.iowaitPercent !== undefined && cpu.iowaitPercent > 0) {
    cpuDetailParts.push('IO 等待 ' + Number(cpu.iowaitPercent).toFixed(1) + '%')
  }
  if (cpu.stealPercent !== null && cpu.stealPercent !== undefined && cpu.stealPercent >= 0.5) {
    cpuDetailParts.push('宿主机抢占 ' + Number(cpu.stealPercent).toFixed(1) + '%')
  }
  const freqParts = [
    cpu.logicalCores ? cpu.logicalCores + ' 核' : '',
    cpu.curSpeedMhz ? formatFreqMhz(cpu.curSpeedMhz) : (cpu.maxSpeedMhz ? '最高 ' + formatFreqMhz(cpu.maxSpeedMhz) : ''),
    cpu.governor || '',
  ].filter(Boolean)

  const psiLevel = classifyPsiLevel(pressure)
  const psiHeadline = psiLevel === 'none' ? '未开启'
    : psiLevel === 'bad' ? '资源争用'
      : psiLevel === 'warn' ? '轻微等待' : '平稳'
  const psiTone = psiLevel === 'bad' ? 'bad' : psiLevel === 'warn' ? 'warn' : psiLevel === 'ok' ? 'on' : 'off'

  const seriesRaw = hostHistory && Array.isArray(hostHistory.series) ? hostHistory.series : []
  const loadSeries = extractNumericSeries(seriesRaw, pt => pt.load)
  const memSeries = extractNumericSeries(seriesRaw, pt => pt.memPercent)
  const cpuSeries = extractNumericSeries(seriesRaw, pt => pt.cpuPercent)

  const cgroupParts = []
  if (cgroup && cgroup.memoryLimitBytes) {
    const curText = cgroup.memoryCurrentBytes !== null && cgroup.memoryCurrentBytes !== undefined
      ? sizeText(cgroup.memoryCurrentBytes) + ' / '
      : ''
    cgroupParts.push('内存 ' + curText + sizeText(cgroup.memoryLimitBytes))
  }
  if (cgroup && cgroup.cpuQuotaCores) {
    cgroupParts.push('CPU ' + cgroup.cpuQuotaCores + ' 核')
  }
  if (cgroup && cgroup.memoryOomKills > 0) {
    cgroupParts.push('OOM ×' + cgroup.memoryOomKills)
  }

  return h('div', { 'data-cm-mon': '' },
    /* ── 1. 宿主摘要与控制条 ── */
    h('div', { 'data-cm-card': '', 'data-cm-mon-head': '' },
      h('div', { 'data-cm-line': '' },
        h('strong', { 'data-cm-heroname': '' }, host.hostname || '本机'),
        h('span', { 'data-cm-tag': '' }, ENV_LABELS[host.environment] || host.environment || '宿主机'),
        h('span', { 'data-cm-dim': '' },
          [host.osPrettyName, host.kernelRelease ? '内核 ' + host.kernelRelease : '', host.arch, host.uptimeSeconds ? '已运行 ' + formatUptime(host.uptimeSeconds) : '']
            .filter(Boolean).join(' · ')),
        h('div', { 'data-cm-grow': '' }),
        snapshot.collectedAt ? h('span', { 'data-cm-hint': '', 'data-cm-mono': '' }, jobClock(snapshot.collectedAt)) : null,
        h('button', {
          'data-cm-chip': '',
          ...(isLive ? { 'data-on': '' } : {}),
          onClick: onToggleLive,
        }, isLive ? '实时刷新开' : '已暂停刷新'),
        h('button', {
          'data-cm-btn': '',
          'data-cm-compact': '',
          disabled: refreshing,
          onClick: onRefresh,
        }, refreshing ? '采样中…' : '立即采样'),
        h('button', {
          'data-cm-btn': '',
          'data-cm-compact': '',
          onClick: onCopySummary,
        }, '复制摘要')),
      error ? h('div', { 'data-cm-warn': '', style: { marginTop: 'var(--cm-s2)' } }, '刷新受阻，正在退避重试：', error) : null),

    /* ── 2. 核心四格遥测（CPU / 内存 / PSI 压力 / 宿主概况） ── */
    h('div', { 'data-cm-mon-kpis': '' },
      // CPU 格
      h('div', { key: 'cpu', 'data-cm-tile': '' },
        h('div', { 'data-cm-tilehead': '' },
          h('span', { 'data-cm-tileicon': '' }, h(Glyph, { name: 'activity', size: 13 })),
          'CPU',
          h('div', { 'data-cm-grow': '' }),
          Array.isArray(cpu.perCorePercent) && cpu.perCorePercent.length > 0
            ? h('button', {
              'data-cm-mon-link': '',
              onClick: onTogglePerCore,
            }, showPerCore ? '收起各核' : '各核')
            : null),
        h('div', { 'data-cm-big': '', key: String(cpuVal) },
          cpuVal,
          cpuReady ? h('span', { 'data-cm-bigunit': '' }, '%') : null),
        h('div', { 'data-cm-tilesub': '' },
          cpuDetailParts.length > 0
            ? cpuDetailParts.join(' · ')
            : (warmupDone || !isLive ? (cpu.model || '—') : '正在建立差值基线…')),
        h('div', { 'data-cm-tilesub': '' },
          '负载 ' + Number(load.one || 0).toFixed(2) + ' / ' + Number(load.five || 0).toFixed(2) + ' / ' + Number(load.fifteen || 0).toFixed(2)
            + (freqParts.length ? ' · ' + freqParts.join(' · ') : '')),
        cpuReady
          ? h(Meter, { percent: cpu.usagePercent, tall: true })
          : null),

      // 内存与 Swap 格
      h('div', { key: 'mem', 'data-cm-tile': '' },
        h('div', { 'data-cm-tilehead': '' },
          h('span', { 'data-cm-tileicon': '' }, h(Glyph, { name: 'cpu', size: 13 })),
          '内存'),
        h('div', { 'data-cm-big': '', key: String(mem.usedPercent || 0) },
          Number(mem.usedPercent || 0).toFixed(1),
          h('span', { 'data-cm-bigunit': '' }, '%')),
        h('div', { 'data-cm-tilesub': '' }, sizeText(mem.usedBytes) + ' / ' + sizeText(mem.totalBytes)),
        h('div', { 'data-cm-tilesub': '' },
          '可用 ' + sizeText(mem.availableBytes)
            + (mem.cachedBytes !== null && mem.cachedBytes !== undefined ? ' · 缓存 ' + sizeText(mem.cachedBytes) : '')
            + (mem.dirtyBytes && mem.dirtyBytes >= 1024 * 1024 ? ' · 脏页 ' + sizeText(mem.dirtyBytes) : '')),
        h(Meter, { percent: mem.usedPercent, tall: true }),
        mem.swapTotalBytes > 0
          ? h('div', { 'data-cm-mon-swap': '' },
            h('span', { 'data-cm-dim': '' }, 'Swap ' + sizeText(mem.swapUsedBytes) + ' / ' + sizeText(mem.swapTotalBytes) + '（' + Number(mem.swapPercent || 0).toFixed(0) + '%）'),
            h(Meter, { percent: mem.swapPercent }))
          : null),

      // PSI 内核压力格
      h('div', { key: 'psi', 'data-cm-tile': '' },
        h('div', { 'data-cm-tilehead': '' },
          h('span', { 'data-cm-tileicon': '' }, h(Glyph, { name: 'gauge', size: 13 })),
          '内核压力 PSI',
          h('div', { 'data-cm-grow': '' }),
          h(Dot, { tone: psiTone })),
        h('div', { 'data-cm-big': '', 'data-cm-mon-psistate': '', 'data-tone': psiTone }, psiHeadline),
        pressure
          ? h('div', { 'data-cm-mon-psilist': '' },
            renderPsiRow('CPU', pressure.cpu, true),
            renderPsiRow('内存', pressure.memory, false),
            renderPsiRow('IO', pressure.io, false))
          : h('div', { 'data-cm-tilesub': '' }, '当前环境未暴露 /proc/pressure（内核未开启或权限受限）')),

      // 容器宿主与插件状态格
      h('div', { key: 'host-summary', 'data-cm-tile': '' },
        h('div', { 'data-cm-tilehead': '' },
          h('span', { 'data-cm-tileicon': '' }, h(Glyph, { name: 'boxes', size: 13 })),
          '运行时概况'),
        h('div', { 'data-cm-big': '' },
          String(summary.running),
          h('span', { 'data-cm-bigunit': '' }, ' / ' + summary.total + ' 运行中')),
        h('div', { 'data-cm-tilesub': '' },
          '节点 ' + summary.nodesReady + '/' + summary.nodesTotal
            + ' · Podman ' + summary.podmanTotal + ' · LXC ' + summary.lxcTotal),
        cgroupParts.length > 0
          ? h('div', { 'data-cm-tilesub': '' }, 'cgroup 限额：' + cgroupParts.join(' · '))
          : h('div', { 'data-cm-tilesub': '' },
            '插件内存 ' + sizeText(runtimeInfo.rssBytes) + (runtimeInfo.uptimeSeconds ? ' · 已运行 ' + formatUptime(runtimeInfo.uptimeSeconds) : '')))),

    /* ── 2.5 可展开每核 CPU 分布 ── */
    showPerCore && Array.isArray(cpu.perCorePercent) && cpu.perCorePercent.length > 0
      ? h('div', { 'data-cm-card': '' },
        h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } },
          '各逻辑核占用（' + cpu.perCorePercent.length + ' 核）',
          cpu.procsRunning !== null && cpu.procsRunning !== undefined
            ? h('span', { 'data-cm-hint': '' }, '可运行队列 ' + cpu.procsRunning + (cpu.procsBlocked ? ' · IO 阻塞 ' + cpu.procsBlocked : ''))
            : null),
        h('div', { 'data-cm-mon-cores': '' },
          ...cpu.perCorePercent.map((pct, index) => {
            const coreId = Array.isArray(cpu.perCoreIds) && Number.isInteger(cpu.perCoreIds[index])
              ? cpu.perCoreIds[index]
              : index
            return h('div', { key: 'c' + coreId, 'data-cm-mon-core': '' },
              h('div', { 'data-cm-line': '' },
                h('span', { 'data-cm-mono': '', 'data-cm-dim': '' }, 'C' + coreId),
                h('div', { 'data-cm-grow': '' }),
                h('span', { 'data-cm-mono': '' }, Number(pct).toFixed(0) + '%')),
              h(Meter, { percent: pct }))
          })))
      : null,

    /* ── 3. 宿主历史趋势 ── */
    h('div', { 'data-cm-card': '' },
      h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } },
        '宿主趋势',
        h('div', { 'data-cm-grow': '' }),
        h('div', { 'data-cm-range': '' },
          ...[['60', '1h'], ['360', '6h'], ['1440', '24h']].map(entry => h('button', {
            key: entry[0],
            'data-cm-rangeitem': '',
            ...(String(minutes) === entry[0] ? { 'data-on': '' } : {}),
            onClick: () => onChangeMinutes && onChangeMinutes(Number(entry[0])),
          }, entry[1])))),
      loadSeries.length >= 2 || memSeries.length >= 2 || cpuSeries.length >= 2
        ? h('div', { 'data-cm-mon-trends': '' },
          h('div', { key: 't-load', 'data-cm-tile': '' },
            h('div', { 'data-cm-tilehead': '' },
              '1 分钟负载',
              h('div', { 'data-cm-grow': '' }),
              h('span', { 'data-cm-mono': '' }, loadSeries.length >= 2 ? '峰值 ' + peakOf(loadSeries).toFixed(2) : '—')),
            h(HostSpark, { series: loadSeries })),
          h('div', { key: 't-mem', 'data-cm-tile': '' },
            h('div', { 'data-cm-tilehead': '' },
              '内存占用（%）',
              h('div', { 'data-cm-grow': '' }),
              h('span', { 'data-cm-mono': '' }, memSeries.length >= 2 ? '峰值 ' + peakOf(memSeries).toFixed(1) + '%' : '—')),
            h(HostSpark, { series: memSeries })),
          cpuSeries.length >= 2
            ? h('div', { key: 't-cpu', 'data-cm-tile': '' },
              h('div', { 'data-cm-tilehead': '' },
                'CPU 占用（%）',
                h('div', { 'data-cm-grow': '' }),
                h('span', { 'data-cm-mono': '' }, '峰值 ' + peakOf(cpuSeries).toFixed(1) + '%')),
              h(HostSpark, { series: cpuSeries }))
            : null)
        : h('div', { 'data-cm-dim': '' }, '历史采样点不足（服务端每 30 秒落盘一次，稍等片刻即可出曲线）。')),

    /* ── 4. 主体双栏：存储挂载 & 块设备 IO  |  容器资源热点 ── */
    h('div', { 'data-cm-mon-grid': '' },
      // 存储挂载 + 块 IO
      h('div', { 'data-cm-card': '' },
        h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } },
          h(Glyph, { name: 'disk', size: 13 }),
          '存储挂载与磁盘 IO',
          h('div', { 'data-cm-grow': '' }),
          h('span', { 'data-cm-hint': '' }, disks.length + ' 个持久化挂载')),
        disks.length === 0
          ? h('div', { 'data-cm-dim': '' }, '没有可读的持久化挂载。')
          : h('div', { 'data-cm-mon-list': '' },
            ...disks.map(disk => h('div', { key: disk.mountPoint, 'data-cm-mon-diskrow': '' },
              h('div', { 'data-cm-line': '' },
                h('span', { 'data-cm-mono': '', 'data-cm-mon-mount': '' }, disk.mountPoint),
                disk.fsType ? h('span', { 'data-cm-tip': '' }, disk.fsType) : null,
                ...(disk.roles || []).map(role => h('span', { key: role, 'data-cm-mon-role': '' }, role)),
                h('div', { 'data-cm-grow': '' }),
                h('span', { 'data-cm-mono': '' }, Number(disk.usedPercent || 0).toFixed(1) + '%')),
              h('div', { 'data-cm-dim': '', 'data-cm-mon-meta': '' },
                sizeText(disk.usedBytes) + ' / ' + sizeText(disk.totalBytes) + ' · 可用 ' + sizeText(disk.availableBytes)
                  + (disk.device ? ' · ' + disk.device : '')),
              h(Meter, { percent: disk.usedPercent })))),
        diskIo.length > 0
          ? h('div', { 'data-cm-mon-sub': '' },
            h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, '块设备实时 IO（/proc/diskstats）'),
            ...diskIo.map(dev => h('div', { key: dev.name, 'data-cm-mon-iorow': '' },
              h('span', { 'data-cm-mono': '' }, dev.name),
              h('span', { 'data-cm-mono': '', 'data-cm-dim': '' },
                '读 ' + formatRateText(dev.readBytesPerSec) + ' · 写 ' + formatRateText(dev.writeBytesPerSec)),
              h('div', { 'data-cm-grow': '' }),
              h('span', { 'data-cm-mono': '', 'data-cm-dim': '' },
                (dev.busyPercent !== null && dev.busyPercent !== undefined
                  ? '繁忙 ' + Number(dev.busyPercent).toFixed(0) + '%'
                  : (warmupDone || !isLive ? '—' : '采样中'))
                  + (dev.inFlight > 0 ? ' · 队列 ' + dev.inFlight : '')))))
          : null),

      // 容器资源热点
      h('div', { 'data-cm-card': '' },
        h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } },
          h(Glyph, { name: 'boxes', size: 13 }),
          '容器资源热点',
          h('div', { 'data-cm-grow': '' }),
          h('div', { 'data-cm-range': '' },
            h('button', {
              'data-cm-rangeitem': '',
              ...(sortMode === 'cpu' ? { 'data-on': '' } : {}),
              onClick: () => onChangeHotspotSort && onChangeHotspotSort('cpu'),
            }, '按 CPU'),
            h('button', {
              'data-cm-rangeitem': '',
              ...(sortMode === 'mem' ? { 'data-on': '' } : {}),
              onClick: () => onChangeHotspotSort && onChangeHotspotSort('mem'),
            }, '按内存'))),
        hotspotRows.length === 0
          ? h('div', { 'data-cm-dim': '' }, '当前没有运行中的容器，或各节点实时占用尚未回传。')
          : h('div', { 'data-cm-mon-list': '' },
            ...hotspotRows.map(item => h('button', {
              key: item.nodeId + '/' + item.name,
              'data-cm-mon-hotrow': '',
              onClick: () => onOpenWorkload && onOpenWorkload(item.nodeId, item.name, item.nodeKind),
            },
              h('div', { 'data-cm-mon-hotmain': '' },
                h('div', { 'data-cm-line': '' },
                  h('strong', null, item.name),
                  h('span', { 'data-cm-tip': '' }, item.nodeLabel),
                  item.oomKills > 0 ? h('span', { 'data-cm-mon-alert': '', 'data-tone': 'bad' }, 'OOM ×' + item.oomKills) : null,
                  item.oomKills === 0 && item.memHighEvents > 0 ? h('span', { 'data-cm-mon-alert': '', 'data-tone': 'warn' }, '内存受压') : null,
                  item.cpuThrottledCount > 0 ? h('span', { 'data-cm-mon-alert': '', 'data-tone': 'warn' }, '限流 ' + item.cpuThrottledCount) : null,
                  h('div', { 'data-cm-grow': '' }),
                  h('span', { 'data-cm-mono': '' }, 'CPU ' + item.cpuPercent.toFixed(1) + '%'),
                  h('span', { 'data-cm-mono': '', 'data-cm-dim': '' },
                    sizeText(item.memUsed) + (item.memLimit > 0 ? ' / ' + sizeText(item.memLimit) : ''))),
                item.memLimit > 0
                  ? h(Meter, { percent: item.memPercent })
                  : null))))),
    ),

    /* ── 5. 底栏双卡：宿主内核与网络总览（不重复罗列网卡表）  |  硬件温度与系统细节 ── */
    h('div', { 'data-cm-mon-grid': '' },
      // 容器宿主内核容量与网络总吞吐
      h('div', { 'data-cm-card': '' },
        h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } },
          h(Glyph, { name: 'network', size: 13 }),
          '内核容量与网络总览',
          h('div', { 'data-cm-grow': '' }),
          onOpenHostNet
            ? h('button', {
              'data-cm-mon-link': '',
              onClick: () => onOpenHostNet('interfaces'),
            }, '管理网卡 →')
            : null,
          onOpenHostNet
            ? h('button', {
              'data-cm-mon-link': '',
              onClick: () => onOpenHostNet('firewall'),
            }, '防火墙 →')
            : null),

        // 聚合主网卡吞吐：完整接口/IP/邻居/NM 连接留给「宿主网络 → 网卡」
        h('div', { 'data-cm-mon-kblock': '' },
          h('div', { 'data-cm-line': '' },
            h('span', { 'data-cm-dim': '' }, '主网卡聚合吞吐'),
            h('span', { 'data-cm-tip': '' }, '活动 ' + netSummary.activePrimaryCount + '/' + netSummary.primaryCount + ' · 共 ' + netSummary.totalCount + ' 口'),
            h('div', { 'data-cm-grow': '' }),
            h('span', { 'data-cm-mono': '' }, '↓ ' + formatRateText(netSummary.rxBytesPerSec) + '  ↑ ' + formatRateText(netSummary.txBytesPerSec))),
          netSummary.errorInterfaces && netSummary.errorInterfaces.length > 0
            ? h('div', { 'data-cm-mon-errlist': '' },
              ...netSummary.errorInterfaces.map(item => h('div', { key: item.name, 'data-cm-mon-krow': '' },
                h(Dot, { tone: 'off' }),
                h('span', { 'data-cm-mono': '' }, item.name),
                h('div', { 'data-cm-grow': '' }),
                h('span', { 'data-cm-mono': '', 'data-cm-dim': '' },
                  [
                    item.errors > 0 ? t('累计错误 ') + item.errors : '',
                    item.dropped > 0 ? t('累计丢包 ') + item.dropped : '',
                  ].filter(Boolean).join(' · ')))))
            : h('div', { 'data-cm-dim': '', 'data-cm-mon-meta': '' }, '各接口无错包/丢包；单口详情与配置请前往「宿主网络 → 网卡」。')),

        // Linux 容器宿主内核容量：conntrack / file-nr / ip_forward
        kernel
          ? h('div', { 'data-cm-mon-sub': '' },
            kernel.conntrack
              ? h('div', { 'data-cm-mon-kblock': '' },
                h('div', { 'data-cm-line': '' },
                  h('span', { 'data-cm-dim': '' }, '连接跟踪 conntrack'),
                  h('div', { 'data-cm-grow': '' }),
                  h('span', { 'data-cm-mono': '' },
                    kernel.conntrack.count
                      + (kernel.conntrack.max ? ' / ' + kernel.conntrack.max + '（' + Number(kernel.conntrack.usedPercent || 0).toFixed(1) + '%）' : ''))),
                kernel.conntrack.usedPercent !== null && kernel.conntrack.usedPercent !== undefined
                  ? h(Meter, { percent: kernel.conntrack.usedPercent })
                  : null)
              : null,
            kernel.fileHandles
              ? h('div', { 'data-cm-mon-krow': '' },
                h('span', { 'data-cm-dim': '' }, '系统文件句柄（file-nr）'),
                h('div', { 'data-cm-grow': '' }),
                h('span', { 'data-cm-mono': '' },
                  kernel.fileHandles.allocated
                    + (kernel.fileHandles.max ? ' / ' + kernel.fileHandles.max : ' / 不限')))
              : null,
            kernel.ipForward !== null && kernel.ipForward !== undefined
              ? h('div', { 'data-cm-mon-krow': '' },
                h('span', { 'data-cm-dim': '' }, 'IPv4 路由转发（ip_forward）'),
                h('div', { 'data-cm-grow': '' }),
                h(Dot, { tone: kernel.ipForward ? 'on' : 'warn' }),
                h('span', { 'data-cm-mono': '' }, kernel.ipForward ? '已开启' : '未开启'))
              : null)
          : null),

      // 硬件温度 + 系统运行时折叠
      h('div', { 'data-cm-card': '' },
        h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } },
          h(Glyph, { name: 'thermometer', size: 13 }),
          '硬件温度'),
        thermals.length === 0
          ? h('div', { 'data-cm-dim': '' }, '当前环境未暴露硬件温度传感器（虚拟机或容器内常见）。')
          : h('div', { 'data-cm-mon-list': '' },
            ...thermals.map(sensor => {
              const tone = thermalTone(sensor)
              const limitLabel = sensor.maxCelsius
                ? '上限 ' + sensor.maxCelsius + '℃'
                : (sensor.critCelsius ? '临界 ' + sensor.critCelsius + '℃' : '')
              return h('div', { key: sensor.label, 'data-cm-mon-thermrow': '' },
                h(Dot, { tone }),
                h('span', null, sensor.label),
                h('div', { 'data-cm-grow': '' }),
                limitLabel
                  ? h('span', { 'data-cm-dim': '', 'data-cm-mono': '' }, limitLabel)
                  : null,
                h('span', { 'data-cm-mono': '', 'data-cm-mon-temp': '', 'data-tone': tone }, Number(sensor.celsius).toFixed(1) + '℃'))
            })),
        h('details', { 'data-cm-details': '', style: { marginTop: 'var(--cm-s4)', marginBottom: 0 } },
          h('summary', null, '主机与插件运行时信息'),
          kv([
            ['型号', host.machineModel || '—'],
            ['内核版本', host.kernelVersion || host.kernelRelease || '—'],
            ['时区', host.timezone || '—'],
            ['CPU 型号', cpu.model || '—'],
            ['指标来源', [cpu.source ? 'CPU:' + cpu.source : '', mem.source ? '内存:' + mem.source : ''].filter(Boolean).join(' · ') || '—'],
            ['Node / PID', (runtimeInfo.nodeVersion || '—') + ' / ' + (runtimeInfo.pid || '—')],
            ['V8 堆 / RSS', sizeText(runtimeInfo.heapUsedBytes) + ' / ' + sizeText(runtimeInfo.rssBytes)],
            ['历史存储', runtimeInfo.metrics ? runtimeInfo.metrics.samples + ' 条 · ' + sizeText(runtimeInfo.metrics.bytes) + '（留 ' + runtimeInfo.metrics.keepDays + ' 天）' : '—'],
          ])))))
}

export function SystemMonitorPane({
  nodes,
  workloads,
  liveByNode,
  hostHistory,
  hostMinutes,
  onChangeMinutes,
  onOpenWorkload,
  onOpenHostNet,
  onToast,
}) {
  const safeNodes = Array.isArray(nodes) ? nodes : []
  const safeWorkloads = Array.isArray(workloads) ? workloads : []
  const activeMinutes = Number(hostMinutes) || 60
  const [snapshot, setSnapshot] = React.useState(null)
  const [loading, setLoading] = React.useState(true)
  const [refreshing, setRefreshing] = React.useState(false)
  const [liveRefresh, setLiveRefresh] = React.useState(true)
  const [warmupDone, setWarmupDone] = React.useState(false)
  const [showPerCore, setShowPerCore] = React.useState(false)
  const [hotspotSort, setHotspotSort] = React.useState('cpu')
  const [error, setError] = React.useState('')

  const mountedRef = React.useRef(true)
  const seqRef = React.useRef(0)
  const liveRefreshRef = React.useRef(liveRefresh)
  const pollerRef = React.useRef(null)

  React.useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      seqRef.current += 1
    }
  }, [])

  const fetchSnapshot = React.useCallback(async (force, signal, showSpin) => {
    const seq = seqRef.current + 1
    seqRef.current = seq
    if (showSpin) setRefreshing(true)
    try {
      const data = await jget('/system' + (force ? '?refresh=1' : ''), { signal })
      if (!mountedRef.current || seqRef.current !== seq) return null
      setSnapshot(data)
      setError('')
      return data
    } catch (err) {
      if (!mountedRef.current || (signal && signal.aborted) || seqRef.current !== seq) return null
      setError(err && err.message ? err.message : String(err))
      return null
    } finally {
      if (mountedRef.current && seqRef.current === seq) {
        setLoading(false)
        setRefreshing(false)
      }
    }
  }, [])

  React.useEffect(() => {
    const poller = createMonitorPoller({
      fetchSnapshot,
      onWarmupDone: setWarmupDone,
      initialLive: liveRefreshRef.current,
    })
    pollerRef.current = poller
    poller.start()

    const onVisibility = () => {
      poller.handleVisibilityChange()
    }
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisibility)

    return () => {
      poller.dispose()
      if (pollerRef.current === poller) pollerRef.current = null
      if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [fetchSnapshot])

  function handleToggleLive() {
    const next = !liveRefreshRef.current
    liveRefreshRef.current = next
    setLiveRefresh(next)
    if (pollerRef.current) pollerRef.current.setLive(next)
  }

  function handleManualRefresh() {
    if (pollerRef.current) void pollerRef.current.refreshManual()
  }

  const workloadSummary = React.useMemo(() => ({
    total: safeWorkloads.length,
    running: safeWorkloads.filter(item => item && item.state === 'running').length,
    nodesTotal: safeNodes.length,
    nodesReady: safeNodes.filter(item => item && item.available).length,
    podmanTotal: safeWorkloads.filter(item => item && item.runtime === 'podman').length,
    lxcTotal: safeWorkloads.filter(item => item && item.runtime === 'lxc').length,
  }), [safeWorkloads, safeNodes])

  const hotspots = React.useMemo(
    () => collectHotspots(liveByNode, safeNodes, hotspotSort),
    [liveByNode, safeNodes, hotspotSort],
  )

  async function copySummary() {
    const summaryText = formatMonitorSummary(snapshot, workloadSummary)
    if (!summaryText) return
    const ok = await copyText(summaryText)
    if (onToast) onToast(ok ? '宿主监控摘要已复制' : { bad: true, text: '复制失败，请稍后重试' })
  }

  return h(SystemMonitorView, {
    snapshot,
    loading,
    refreshing,
    error,
    liveRefresh,
    warmupDone,
    showPerCore,
    hotspotSort,
    workloadSummary,
    hotspots,
    hostHistory,
    activeMinutes,
    onToggleLive: handleToggleLive,
    onRefresh: handleManualRefresh,
    onCopySummary: () => { void copySummary() },
    onTogglePerCore: () => setShowPerCore(prev => !prev),
    onChangeHotspotSort: setHotspotSort,
    onChangeMinutes,
    onOpenWorkload,
    onOpenHostNet,
  })
}
