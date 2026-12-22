import React from 'react'
import { h, jget } from './runtime.js'
import { pushCpuSamples, pushHostLoad } from './format.js'

/* ───────────────────────── 小组件 ───────────────────────── */

export function Dot({ tone }) {
  const props = { 'data-cm-dot': '' }
  if (tone) props['data-' + tone] = ''
  return h('span', props)
}

/**
 * 内联线性图标。只留几条能一眼认出的形状，全部 24×24 网格、随 currentColor 上色，
 * 不引图标库 —— 一个面板为七个图标背一整个 iconfont 是没必要的。
 */
export const GLYPHS = {
  search: [['circle', { cx: 11, cy: 11, r: 8 }], ['path', { d: 'm21 21-4.3-4.3' }]],
  refresh: [['path', { d: 'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8' }],
    ['path', { d: 'M21 3v5h-5' }],
    ['path', { d: 'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16' }],
    ['path', { d: 'M8 16H3v5' }]],
  shield: [['path', { d: 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z' }]],
  wrench: [['path', { d: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z' }]],
  activity: [['path', { d: 'M22 12h-4l-3 9L9 3l-3 9H2' }]],
  cpu: [['rect', { x: 4, y: 4, width: 16, height: 16, rx: 2 }],
    ['rect', { x: 9, y: 9, width: 6, height: 6 }],
    ['path', { d: 'M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2' }]],
  boxes: [['rect', { x: 3, y: 3, width: 7, height: 7, rx: 1 }],
    ['rect', { x: 14, y: 3, width: 7, height: 7, rx: 1 }],
    ['rect', { x: 3, y: 14, width: 7, height: 7, rx: 1 }],
    ['rect', { x: 14, y: 14, width: 7, height: 7, rx: 1 }]],
  disk: [['path', { d: 'M22 12H2' }],
    ['path', { d: 'M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z' }],
    ['path', { d: 'M6 16h.01M10 16h.01' }]],
  gauge: [['path', { d: 'm12 14 4-4' }],
    ['path', { d: 'M3.34 19a10 10 0 1 1 17.32 0' }]],
  network: [['rect', { x: 16, y: 16, width: 6, height: 6, rx: 1 }],
    ['rect', { x: 2, y: 16, width: 6, height: 6, rx: 1 }],
    ['rect', { x: 9, y: 2, width: 6, height: 6, rx: 1 }],
    ['path', { d: 'M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3' }],
    ['path', { d: 'M12 12V8' }]],
  thermometer: [['path', { d: 'M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z' }]],
}

export function Glyph({ name, size }) {
  const parts = GLYPHS[name] || []
  const px = size || 14
  return h('svg', {
    width: px, height: px, viewBox: '0 0 24 24', fill: 'none',
    stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round',
    'aria-hidden': 'true', focusable: 'false',
  }, ...parts.map((part, index) => h(part[0], { key: index, ...part[1] })))
}

/**
 * 数据格：整个面板里「一个数字」只走这一种排版。
 * 材质借 [data-cm-tile]（hairline + 凹槽底 + 圆角 10），数字统一 28px 等宽，
 * 这样详情页的三块和首页的宿主三格看起来是同一个东西，而不是两套。
 */
export function DataTile({ icon, label, value, unit, sub, trail, extra }) {
  return h('div', { 'data-cm-tile': '' },
    h('div', { 'data-cm-tilehead': '' },
      icon ? h('span', { 'data-cm-tileicon': '' }, h(Glyph, { name: icon, size: 13 })) : null,
      label),
    /* key=值：值变了 React 重建这个 DOM，CSS 的 cm-tick 动画重放一次，提示「更新了」 */
    h('div', { 'data-cm-big': '', key: String(value) }, value,
      unit ? h('span', { 'data-cm-bigunit': '' }, unit) : null,
      trail || null),
    sub ? h('div', { 'data-cm-tilesub': '' }, sub) : null,
    extra || null)
}

/** 三格信息位：一个图标、一句标题、一段说明。比 96px 宽的 kv 表更好扫。 */
export function InfoCell({ icon, title, hint }) {
  return h('div', { 'data-cm-cell': '' },
    h('div', { 'data-cm-cellhead': '' },
      h('span', { 'data-cm-tileicon': '' }, h(Glyph, { name: icon, size: 14 })),
      h('strong', null, title)),
    h('div', { 'data-cm-cellbody': '' }, hint))
}

export function kv(entries) {
  const children = []
  entries.forEach(([key, value], index) => {
    if (value === null || value === undefined || value === '') return
    children.push(h('b', { key: 'k' + index }, key))
    children.push(h('span', { key: 'v' + index, 'data-cm-mono': typeof value === 'string' && /^[a-f0-9]{12,}$/.test(value) ? '' : undefined }, value))
  })
  return h('div', { 'data-cm-kv': '' }, children)
}

/**
 * 状态 → 色调，只留四档：on（跑着）/ bad（崩了）/ warn（正在变或没在服务）/ off（停着）。
 *
 * 以前 on/warn/off 三档时，「已停止」和「异常退出」都是灰点，运维一眼分不开 ——
 * 这是最要命的一条，所以 bad 必须独立。反过来，档位也不能多到需要背：
 * created / paused 都归 warn，因为它们的共同点是「现在没在提供服务」。
 */

/* ───────────────────────── 崩溃兜底 ───────────────────────── */

/**
 * 渲染兜底：任何子组件在渲染期抛错，React 18 会卸载整棵树 —— 表现出来就是整页白屏。
 * 这里把崩溃关在一块区域内，并把错误摊开给人看：既是不白屏的保险，
 * 也是下次定位问题的一手证据（DSH 不会把前端异常写进宿主日志）。
 */
export class PaneBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
    this.retry = this.retry.bind(this)
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    try {
      console.error('[container-manager] ' + (this.props.label || '面板') + ' 渲染失败', error, info)
    } catch {
      // 控制台都不可用就算了，别再抛
    }
  }

  retry() {
    this.setState({ error: null })
  }

  render() {
    const error = this.state.error
    if (!error) return this.props.children
    const where = this.props.label || '这块内容'
    const text = String((error && (error.stack || error.message)) || error || '未知错误')
    const head = text.split('\n').slice(0, 8).join('\n')
    return h('div', { 'data-cm-card': '', 'data-cm-crash': '' },
      h('div', { 'data-cm-warn': '' }, where + ' 渲染出错，已经拦在这里（页面其它部分还能用）'),
      h('pre', { 'data-cm-pre': '' }, head),
      h('div', { 'data-cm-actions': '' },
        h('button', { 'data-cm-btn': '', 'data-primary': '', onClick: this.retry }, '重试'),
        h('button', { 'data-cm-btn': '', onClick: () => { try { window.location.reload() } catch { /* 忽略 */ } } }, '刷新页面')),
      h('div', { 'data-cm-dim': '', style: { marginTop: '6px' } },
        '把上面这几行发给汐，就能直接定位。'))
  }
}

/**
 * 容器实时占用。10 秒取一次 —— `podman stats --no-stream` 单次要 1~2 秒，
 * 跟着 /state 的 4 秒轮询跑会把面板拖慢。切节点或卸载就停。
 */
/**
 * CPU 走向：每个容器只留最近 3 个采样（/stats 是 10 秒一次，约 30 秒窗口）。
 *
 * 为什么不做 sparkline：10 秒才采一个点，折线的起伏来自采样间隔而不是负载本身，
 * 那种图会让人以为自己看见了毛刺。一个 ↗ / → / ↘ 足够回答「在涨还是在落」，
 * 而且不撒谎。
 */

export function useStats(nodeIds) {
  const ids = Array.isArray(nodeIds) ? nodeIds.filter(Boolean) : []
  const key = ids.join(',')
  const [byNode, setByNode] = React.useState(new Map())
  const [problems, setProblems] = React.useState(new Map())

  React.useEffect(() => {
    const list = key ? key.split(',') : []
    if (list.length === 0) return undefined
    let cancelled = false
    let timer = null
    const tick = async () => {
      const values = new Map()
      const failures = new Map()
      await Promise.all(list.map(async (id) => {
        try {
          const data = await jget('/stats?node=' + encodeURIComponent(id))
          values.set(id, data)
        } catch (e) {
          failures.set(id, e && e.message ? e.message : String(e))
        }
      }))
      if (cancelled) return
      pushCpuSamples(values)
      pushHostLoad(values)
      setByNode(values)
      setProblems(failures)
      timer = window.setTimeout(tick, 10000)
    }
    tick()
    return () => {
      cancelled = true
      if (timer) window.clearTimeout(timer)
    }
  }, [key])

  const out = new Map()
  for (const id of key ? key.split(',') : []) {
    const value = byNode.get(id) || null
    const rows = value && Array.isArray(value.containers) ? value.containers : []
    const byName = new Map()
    for (const row of rows) byName.set(row.name, row)
    out.set(id, { value, problem: problems.get(id) || null, rows, byName })
  }
  return out
}

/** 字节数转人读的大小。 */

export function useHostHistory(nodeId, minutes) {
  const [state, setState] = React.useState({ series: [], info: null, problem: null })
  React.useEffect(() => {
    if (!nodeId) return undefined
    let cancelled = false
    let timer = null
    const tick = async () => {
      try {
        const data = await jget('/metrics?node=' + encodeURIComponent(nodeId)
          + '&minutes=' + encodeURIComponent(minutes) + '&points=120')
        if (!cancelled) {
          setState({
            series: Array.isArray(data.series) ? data.series : [],
            info: data.info || null,
            problem: null,
          })
        }
      } catch (e) {
        if (!cancelled) {
          setState(prev => ({ ...prev, problem: e && e.message ? e.message : String(e) }))
        }
      }
      if (!cancelled) timer = window.setTimeout(tick, 60000)
    }
    tick()
    return () => {
      cancelled = true
      if (timer) window.clearTimeout(timer)
    }
  }, [nodeId, minutes])
  return state
}

export function HostSpark({ series }) {
  const list = (Array.isArray(series) ? series : []).map(Number).filter(Number.isFinite)
  if (list.length < 2) return null
  const width = 100
  const height = 26
  const peak = Math.max(...list)
  const scale = peak > 0 ? peak : 1
  const step = width / (list.length - 1)
  const at = (value, index) => (index * step).toFixed(2) + ','
    + (height - (value / scale) * (height - 3) - 1.5).toFixed(2)
  const points = list.map(at).join(' ')
  const tail = at(list[list.length - 1], list.length - 1).split(',')
  return h('svg', {
    'data-cm-spark': '', viewBox: '0 0 ' + width + ' ' + height,
    preserveAspectRatio: 'none', 'aria-hidden': 'true', focusable: 'false',
    title: '近 ' + list.length + ' 次采样，峰值 ' + peak.toFixed(2),
  },
    h('polygon', { 'data-cm-spark-area': '', points: '0,' + height + ' ' + points + ' ' + width + ',' + height }),
    h('polyline', { 'data-cm-spark-line': '', points, vectorEffect: 'non-scaling-stroke' }),
    h('circle', { 'data-cm-spark-dot': '', cx: tail[0], cy: tail[1], r: 1.5 }))
}

/**
 * 列表行里的双色微进度：CPU 一条青色、内存一条绿色。
 * 内存那条只在容器真的设了上限时才画 —— 没有上限时「已用 / 0」算不出百分比，
 * 拿它当分母画一根 100% 的条是在骗人，所以宁可少画一条。
 */
export function RowBars({ usage }) {
  if (!usage) return null
  const cpu = Math.max(0, Math.min(100, Number(usage.cpuPercent) || 0))
  const limit = Number(usage.memLimit) || 0
  const mem = limit > 0
    ? Math.max(0, Math.min(100, (Number(usage.memUsed) || 0) / limit * 100))
    : null
  if (!(cpu > 0.5) && (mem === null || !(mem > 0.5))) return null
  const bars = [h('i', { key: 'cpu', 'data-kind': 'cpu', title: 'CPU ' + cpu.toFixed(1) + '%' },
    h('b', { style: { width: cpu.toFixed(1) + '%' } }))]
  if (mem !== null) {
    bars.push(h('i', { key: 'mem', 'data-kind': 'mem', title: '占内存上限 ' + mem.toFixed(0) + '%' },
      h('b', { style: { width: mem.toFixed(1) + '%' } })))
  }
  return h('div', { 'data-cm-bars': '' }, bars)
}

export function Meter({ percent, tick, tall }) {
  const value = Math.max(0, Math.min(100, Number(percent) || 0))
  const props = { 'data-cm-meter': '' }
  if (tall) props['data-tall'] = ''
  if (value >= 90) props['data-bad'] = ''
  else if (value >= 75) props['data-warn'] = ''
  const mark = Number(tick) > 0 && Number(tick) < 100
    ? h('u', { 'data-cm-tick': '', style: { left: Number(tick) + '%' } })
    : null
  return h('div', props, h('i', { style: { width: value + '%' } }), mark)
}

/**
 * 把 tab 内容的求值推迟到子组件里做。
 *
 * 直接在 Panel 的 render 里调 body()，元素创建期间的异常会被算在 Panel 头上，
 * tab 那层 PaneBoundary 根本接不到 —— 只有最外层能兜，等于白加一层。
 */
export function TabContent({ render }) {
  return render()
}

/**
 * 宿主网络：网卡 / 路由 / DNS / NM 连接 / 监听端口，10 秒一次。
 * 全是只读，改配置走另一个接口（挂起在待确认里）。
 */
export function useHostNet() {
  const [data, setData] = React.useState(null)
  const [problem, setProblem] = React.useState(null)

  React.useEffect(() => {
    let cancelled = false
    let timer = null
    const tick = async () => {
      try {
        const value = await jget('/net/host')
        if (cancelled) return
        setData(value)
        setProblem(null)
      } catch (e) {
        if (cancelled) return
        setProblem(e && e.message ? e.message : String(e))
      }
      if (!cancelled) timer = window.setTimeout(tick, 10000)
    }
    tick()
    return () => {
      cancelled = true
      if (timer) window.clearTimeout(timer)
    }
  }, [])

  return { data, problem }
}


export function planBlock(plan) {
  if (!plan || !Array.isArray(plan.items) || plan.items.length === 0) return null
  return h('div', { 'data-cm-plan': '' },
    ...plan.items.map((entry, index) => h('div', {
      key: index,
      'data-cm-planitem': '',
      'data-tone': entry.tone || 'info',
    }, entry.text)),
    Array.isArray(plan.blockers) && plan.blockers.length > 0
      ? h('div', { 'data-cm-planblock': '' }, '会挡住：' + plan.blockers.join('；'))
      : null)
}


export function fieldWide(label, input) {
  return h('div', { 'data-cm-field': '', style: { gridColumn: '1 / -1' } }, h('label', null, label), input)
}

/** 表单里的分区小标题（grid 里独占整行，见 [data-cm-sec] 的 grid-column）。 */
export function sec(label) {
  return h('div', { 'data-cm-sec': '' }, label)
}

/**
 * 给容器网卡抽一个 MAC。前缀 00:16:3e 是 LXC / Xen 传统分给虚拟网卡的 OUI，
 * 用它就不会和真实厂商的网卡撞号；后三个字节随机。
 * 后端也会校验一遍，这里只是让表单有个说得过去的初始值。
 */

export function linesBox(value, onChange, placeholder) {
  return h('textarea', {
    'data-cm-input': '',
    value,
    placeholder,
    spellCheck: false,
    style: { minHeight: '62px', resize: 'vertical', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 'var(--cm-f-sm)', lineHeight: '1.55' },
    onChange: event => onChange(event.target.value),
  })
}


export function field(label, input) {
  return h('div', { 'data-cm-field': '' }, h('label', null, label), input)
}


export const VIEWS = [
  ['podman', 'Podman'],
  ['lxc', 'LXC'],
  ['monitor', '系统监控'],
  ['host', '宿主网络'],
  ['capability', '体检'],
  ['activity', '活动'],
]

// 每页自己的子 tab。Podman 那套是原来就有的，LXC 是新的。
export const PODMAN_TABS = [
  ['projects', '项目'],
  ['containers', '容器'],
  ['images', '镜像'],
  ['volumes', '卷'],
  ['networks', '网络'],
  ['pods', 'Pod'],
  ['secrets', '密钥'],
  ['quadlet', 'Quadlet'],
]
export const LXC_TABS = [
  ['containers', '容器'],
  ['images', '镜像'],
  ['networks', '网络'],
  ['storage', '存储'],
  ['backup', '备份'],
]
export const HOST_TABS = [
  ['interfaces', '网卡'],
  ['routes', '路由'],
  ['dns', 'DNS'],
  ['firewall', '防火墙'],
  ['diagnose', '诊断'],
]



export function ContainerIcon({ size }) {
  const edge = typeof size === 'number' ? size : 18
  return h('svg', {
    width: edge,
    height: edge,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true',
  },
    h('path', { d: 'M4 7.5 12 3l8 4.5v9L12 21l-8-4.5z' }),
    h('path', { d: 'M4 7.5 12 12l8-4.5M12 12v9' }),
    h('circle', { cx: 19.2, cy: 5.2, r: 2.2, fill: 'var(--dsw-alias-state-success-primary,#22c55e)', stroke: 'none' }),
  )
}

