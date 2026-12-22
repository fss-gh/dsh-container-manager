import React from 'react'
import { API, baseHeaders, h, jget, jpost } from './runtime.js'
import { AUDIT_FILTERS, AUDIT_DANGER, clockText, auditOk } from './format.js'
import { Dot } from './ui.js'

/* ───────────────── 能力体检（rootless 到底能做什么） ───────────────── */

// Dot 只认 on / off / warn / bad 四种色（跟容器状态同一套语义）
const CHECK_TONE = { ok: 'on', degraded: 'warn', missing: 'bad', unknown: 'off' }

export function CapabilityPane({ nodes, onToast }) {
  const usable = nodes.filter(node => node.available)
  const [nodeId, setNodeId] = React.useState(usable[0] ? usable[0].id : null)
  const [data, setData] = React.useState(null)
  const [error, setError] = React.useState('')
  const [busy, setBusy] = React.useState(false)

  const load = React.useCallback(async (refresh) => {
    if (!nodeId) return
    setBusy(true)
    setError('')
    try {
      setData(await jget('/capabilities?node=' + encodeURIComponent(nodeId) + (refresh ? '&refresh=1' : '')))
    } catch (err) {
      setData(null)
      setError(err && err.message ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }, [nodeId])

  React.useEffect(() => { load(false) }, [load])

  if (usable.length === 0) {
    return h('div', { 'data-cm-card': '' }, h('div', { 'data-cm-warn': '' }, '没有可用的节点。'))
  }

  const checks = data && Array.isArray(data.checks) ? data.checks : []
  const counts = {}
  for (const check of checks) counts[check.state] = (counts[check.state] || 0) + 1

  function copyFix(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text)
        if (onToast) onToast('命令已复制')
      } else if (onToast) {
        onToast('浏览器不给剪贴板权限，手动选一下')
      }
    } catch {
      if (onToast) onToast('复制失败，手动选一下')
    }
  }

  return h('div', { 'data-cm-cap': '' },
    h('div', { 'data-cm-chipwrap': '' },
      h('div', { 'data-cm-chips': '' },
        nodes.map(node => h('button', {
          key: node.id,
          'data-cm-chip': '',
          ...(node.id === nodeId ? { 'data-on': '' } : {}),
          disabled: !node.available,
          title: node.available ? node.label : (node.reason || '这个节点不可用'),
          onClick: () => { if (node.available) setNodeId(node.id) },
        }, node.label))),
      h('button', {
        'data-cm-btn': '',
        disabled: busy || !nodeId,
        onClick: () => load(true),
      }, busy ? '探…' : '重新探测')),
    error ? h('div', { 'data-cm-warn': '' }, error) : null,
    !error && !data ? h('div', { 'data-cm-dim': '' }, '探测中…') : null,
    data
      ? h('div', null,
        h('div', {
          'data-cm-card': '',
          'data-cm-capsum': '',
        },
        h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0, margin: 0 } }, data.node + ' 的能力'),
        h('div', { 'data-cm-dim': '' },
          [counts.ok ? counts.ok + ' 项可用' : '', counts.degraded ? counts.degraded + ' 项受限' : '',
            counts.missing ? counts.missing + ' 项缺失' : '', counts.unknown ? counts.unknown + ' 项没探出来' : '']
            .filter(Boolean).join(' · ') || '没有可判定的项'),
        data.lxcBackends && data.lxcBackends.length
          ? h('div', { 'data-cm-dim': '' }, 'LXC 能用的存储后端：' + data.lxcBackends.join(' / '))
          : null),
        h('div', { 'data-cm-caplist': '' },
          checks.map(check => h('div', { key: check.id, 'data-cm-caprow': '' },
            h(Dot, { tone: CHECK_TONE[check.state] || 'off' }),
            h('div', { 'data-cm-grow': '' },
              h('div', { 'data-cm-capname': '' }, check.label,
                h('span', { 'data-cm-dim': '', style: { marginLeft: '8px' } }, check.id)),
              h('div', { 'data-cm-dim': '', 'data-cm-capdetail': '' }, check.detail)),
            check.fix
              ? h('button', {
                'data-cm-btn': '',
                'data-cm-compact': '',
                title: check.fix,
                onClick: () => copyFix(check.fix),
              }, '复制修复命令')
              : null))),
      h(AuthzCard, { onToast }),
      h(AlertsCard, { onToast }))
      : null)
}


/* ── 告警：规则 + 出口 + 发一条测试 ── */

export function AlertsCard({ onToast }) {
  const [data, setData] = React.useState(null)
  const [error, setError] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const [hookUrl, setHookUrl] = React.useState('')
  const [hookKind, setHookKind] = React.useState('json')

  const load = React.useCallback(async () => {
    try {
      setData(await jget('/alerts'))
      setError('')
    } catch (err) {
      setError(err && err.message ? err.message : String(err))
    }
  }, [])

  React.useEffect(() => { load() }, [load])

  async function saveRules(rules) {
    setBusy(true)
    try {
      await jpost('/alerts/rules', { rules })
      await load()
    } catch (err) {
      setError('存不了：' + (err && err.message ? err.message : String(err)))
    } finally {
      setBusy(false)
    }
  }

  function toggleRule(rule) {
    const rules = (data.rules || []).map(item => item.kind === rule.kind ? { ...item, enabled: item.enabled === false } : item)
    saveRules(rules)
  }

  async function addRule(kind) {
    if ((data.rules || []).some(rule => rule.kind === kind)) return
    const threshold = kind === 'disk' ? 85 : kind === 'pending' ? 10 : 3
    await saveRules([...(data.rules || []), { id: kind, kind, threshold, enabled: true }])
  }

  async function addHook() {
    const url = hookUrl.trim()
    if (!/^https?:\/\//.test(url)) {
      setError('出口地址要以 http:// 或 https:// 开头。')
      return
    }
    setBusy(true)
    try {
      await jpost('/alerts/webhooks/add', {
        id: 'hook-' + Date.now().toString(36),
        name: hookKind + ' 出口',
        url,
        kind: hookKind,
        enabled: true,
      })
      setHookUrl('')
      await load()
      onToast && onToast('出口加好了，点「发一条测试」验证')
    } catch (err) {
      setError('加不了：' + (err && err.message ? err.message : String(err)))
    } finally {
      setBusy(false)
    }
  }

  async function removeHook(id) {
    setBusy(true)
    try {
      await jpost('/alerts/webhooks/delete', { id })
      await load()
    } catch (err) {
      setError('删不掉：' + (err && err.message ? err.message : String(err)))
    } finally {
      setBusy(false)
    }
  }

  async function sendTest() {
    setBusy(true)
    try {
      const result = await jpost('/alerts/test', {})
      const sent = (result.sent || []).length
      const failed = (result.failed || []).length
      onToast && onToast(failed > 0
        ? { bad: true, text: sent + ' 条发出，' + failed + ' 条失败：' + (result.failed[0].message || '') }
        : '测试告警发出 ' + sent + ' 条')
      await load()
    } catch (err) {
      setError('发不了：' + (err && err.message ? err.message : String(err)))
    } finally {
      setBusy(false)
    }
  }

  if (!data) {
    return error ? h('div', { 'data-cm-card': '' }, h('div', { 'data-cm-warn': '' }, error)) : null
  }

  const rules = data.rules || []
  const hooks = data.webhooks || []
  const KIND_TEXT = { unhealthy: '容器不健康', restarts: '容器反复重启', disk: '宿主盘占用', pending: '危险操作等人确认太久' }
  return h('div', { 'data-cm-card': '' },
    h('div', { 'data-cm-line': '' },
      h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0, margin: 0 } }, '告警出口'),
      h('div', { 'data-cm-grow': '' }),
      h('button', { 'data-cm-btn': '', disabled: busy || hooks.length === 0, onClick: sendTest }, '发一条测试')),
    h('div', { 'data-cm-dim': '', style: { marginTop: '4px' } },
      '同一件事在 ' + (data.dedupeMinutes || 30) + ' 分钟内只发一次。出口地址只显示掩码，token 不会打到面板上。'),
    h('div', { 'data-cm-facts': '', style: { marginTop: '8px', flexWrap: 'wrap' } },
      rules.length === 0
        ? h('span', { 'data-cm-dim': '' }, '还没有规则，先添加一条。')
        : rules.map(rule => h('button', {
          key: rule.kind,
          'data-cm-chip': '',
          ...(rule.enabled === false ? {} : { 'data-on': '' }),
          title: '阈值 ' + rule.threshold,
          disabled: busy,
          onClick: () => toggleRule(rule),
        }, (KIND_TEXT[rule.kind] || rule.kind) + ' ≥ ' + rule.threshold))),
    h('div', { 'data-cm-facts': '', style: { marginTop: '8px', flexWrap: 'wrap' } },
      ...Object.entries(KIND_TEXT).filter(([kind]) => !rules.some(rule => rule.kind === kind)).map(([kind, label]) =>
        h('button', { key: 'add-' + kind, 'data-cm-btn': '', disabled: busy, onClick: () => addRule(kind) }, '＋ ' + label))),
    hooks.length === 0
      ? h('div', { 'data-cm-warn': '', style: { marginTop: '8px' } }, '还没有出口 —— 告警只会留在面板里，没人会收到通知。')
      : h('div', { style: { marginTop: '8px' } },
        ...hooks.map(hook => h('div', { key: hook.id, 'data-cm-line': '' },
          h(Dot, { tone: hook.enabled ? 'on' : 'off' }),
          h('span', { 'data-cm-mono': '', style: { fontSize: 'var(--cm-f-xs)' } }, hook.url),
          h('span', { 'data-cm-dim': '' }, hook.kind),
          h('div', { 'data-cm-grow': '' }),
          h('button', { 'data-cm-btn': '', 'data-cm-compact': '', disabled: busy, onClick: () => removeHook(hook.id) }, '删')))),
    h('div', { 'data-cm-formrow': '', style: { marginTop: '8px' } },
      h('select', {
        'data-cm-select': '',
        value: hookKind,
        onChange: event => setHookKind(event.target.value),
      },
        h('option', { value: 'json' }, 'json（POST 结构化体）'),
        h('option', { value: 'ntfy' }, 'ntfy'),
        h('option', { value: 'bark' }, 'bark')),
      h('input', {
        'data-cm-input': '',
        style: { flex: '1', minWidth: '240px' },
        placeholder: 'https://ntfy.sh/你的主题 或 https://api.day.app/你的key',
        value: hookUrl,
        onChange: event => setHookUrl(event.target.value),
      }),
      h('button', { 'data-cm-btn': '', disabled: busy || !hookUrl.trim(), onClick: addHook }, '加出口')),
    (data.recent || []).length > 0
      ? h('div', { 'data-cm-dim': '', style: { fontSize: 'var(--cm-f-xs)', marginTop: '6px' } },
        '最近发过：' + data.recent.slice(-3).map(item => item.title).join(' / '))
      : null,
    error ? h('div', { 'data-cm-warn': '', style: { marginTop: '6px' } }, error) : null)
}

/* ── AI 权限：三档角色 + deny 黑名单（只有面板能改，AI 不能给自己提权） ── */

export function AuthzCard({ onToast }) {
  const [data, setData] = React.useState(null)
  const [error, setError] = React.useState('')
  const [busy, setBusy] = React.useState(false)

  const load = React.useCallback(async () => {
    try {
      setData(await jget('/authz'))
      setError('')
    } catch (err) {
      setError(err && err.message ? err.message : String(err))
    }
  }, [])

  React.useEffect(() => { load() }, [load])

  async function pick(role) {
    setBusy(true)
    try {
      await jpost('/authz/set', { role })
      await load()
      if (onToast) onToast('AI 现在是 ' + role)
    } catch (err) {
      setError('改不了：' + (err && err.message ? err.message : String(err)))
    } finally {
      setBusy(false)
    }
  }

  if (!data) {
    return error
      ? h('div', { 'data-cm-card': '' }, h('div', { 'data-cm-warn': '' }, error))
      : null
  }

  const matrix = Array.isArray(data.matrix) ? data.matrix : []
  return h('div', { 'data-cm-card': '' },
    h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0, margin: 0 } }, 'AI 权限'),
    h('div', { 'data-cm-dim': '', style: { marginTop: '4px' } },
      '这道闸门管的是 AI 能「发起」什么，不是替人省确认：危险操作永远还要你在待确认里点一下。'),
    h('div', { 'data-cm-facts': '', style: { marginTop: '8px', flexWrap: 'wrap' } },
      matrix.map(row => h('button', {
        key: row.role,
        'data-cm-btn': '',
        'data-cm-compact': '',
        ...(row.role === data.role ? { 'data-primary': '' } : {}),
        disabled: busy,
        title: row.text,
        onClick: () => pick(row.role),
      }, row.role))),
    h('div', { 'data-cm-dim': '', style: { fontSize: 'var(--cm-f-xs)', marginTop: '6px' } },
      (matrix.find(row => row.role === data.role) || {}).text || ''),
    data.deny && data.deny.length > 0
      ? h('div', { 'data-cm-warn': '', style: { marginTop: '6px' } },
        '配置里还有 deny 名单挡着这些工具：' + data.deny.join('、'))
      : null,
    error ? h('div', { 'data-cm-warn': '', style: { marginTop: '6px' } }, error) : null)
}


/* ───────────────────────── 活动日志（审计） ───────────────────────── */

export function TrashPane() {
  const [items, setItems] = React.useState([])
  const [error, setError] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const load = React.useCallback(async () => {
    try { setItems(await jget('/trash')); setError('') }
    catch (e) { setError(e.message) }
  }, [])
  React.useEffect(() => { load() }, [load])
  async function act(op, id) {
    setBusy(true)
    setError('')
    try { await jpost('/trash/' + op, { id }); await load() }
    catch (e) { setError(e.message) }
    finally { setBusy(false) }
  }
  return h('div', { 'data-cm-card': '' },
    h('div', { 'data-cm-line': '' },
      h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0, margin: 0 } }, '回收站'),
      h('div', { 'data-cm-grow': '' }),
      h('button', { 'data-cm-btn': '', disabled: busy, onClick: load }, '刷新')),
    h('div', { 'data-cm-dim': '' }, 'Podman 删除会先停容器并改名进这里；恢复会保留原运行状态，彻底删除才真的删。'),
    error ? h('div', { 'data-cm-warn': '' }, error) : null,
    items.length === 0
      ? h('div', { 'data-cm-empty': '' }, '回收站是空的。')
      : items.map(item => h('div', { key: item.id, 'data-cm-line': '' },
          h('div', { 'data-cm-grow': '' },
            h('div', null, item.originalName),
            h('div', { 'data-cm-dim': '' }, item.node + ' · ' + item.createdAt)),
          h('button', { 'data-cm-btn': '', disabled: busy, onClick: () => act('restore', item.id) }, '恢复'),
          h('button', { 'data-cm-btn': '', 'data-danger': '', disabled: busy, onClick: () => act('purge', item.id) }, '彻底删除'))))
}

export function ActivityPane() {
  const [rows, setRows] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState(null)
  const [filter, setFilter] = React.useState('all')
  const [limit, setLimit] = React.useState(300)
  const alive = React.useRef(true)

  const load = React.useCallback(async () => {
    try {
      const value = await jget('/audit?limit=' + limit)
      if (!alive.current) return
      setRows(Array.isArray(value) ? value : [])
      setError(null)
    } catch (e) {
      if (alive.current) setError(e instanceof Error ? e : new Error(String(e)))
    } finally {
      if (alive.current) setLoading(false)
    }
  }, [limit])

  React.useEffect(() => { alive.current = true; load() }, [load])

  const shown = rows.filter((row) => {
    if (filter === 'panel') return row.principal === 'panel'
    if (filter === 'api') return row.principal === 'api'
    if (filter === 'danger') {
      const action = String(row.action || '').toLowerCase()
      return AUDIT_DANGER.some((word) => action.includes(word))
    }
    return true
  })

  return h('div', null,
    h('div', { 'data-cm-card': '' },
      h('div', { style: { display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' } },
        h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0, margin: 0 } }, '活动日志'),
        h('div', { 'data-cm-grow': '' }),
        ...AUDIT_FILTERS.map((entry) => h('button', {
          key: entry[0],
          'data-cm-chip': '',
          ...(filter === entry[0] ? { 'data-on': '' } : {}),
          onClick: () => setFilter(entry[0]),
        }, entry[1])),
        h('button', { 'data-cm-btn': '', disabled: loading, onClick: () => { setLoading(true); load() } }, '刷新')),
      h('div', { 'data-cm-dim': '', style: { margin: '6px 0 10px', fontSize: 'var(--cm-f-xs)' } },
        '最近 ' + shown.length + ' 条 · 谁点过危险操作、AI 发起过什么，都记在 audit.jsonl 里')),
    h('div', { 'data-cm-card': '' },
      error
        ? h('div', { 'data-cm-warn': '' }, '读不到活动日志：' + error)
        : loading && rows.length === 0
          ? h('div', { 'data-cm-skeleton': '' },
            h('div', { key: 'sk1' }), h('div', { key: 'sk2' }), h('div', { key: 'sk3' }))
          : shown.length === 0
            ? h('div', { 'data-cm-empty': '' }, '这个筛选下还没有记录。')
            : h('div', { 'data-cm-audit': '' },
              h('div', { 'data-cm-audit-row': '', 'data-head': '' },
                h('span', null, '时间'), h('span', null, '谁'), h('span', null, '动作'),
                h('span', null, '目标'), h('span', null, '说明'), h('span', null, '结果')),
              ...shown.map((row, index) => {
                const ok = auditOk(row)
                const target = [row.node, row.target].filter(Boolean).join(' / ')
                return h('div', {
                  key: String(row.ts || row.at || '') + '#' + index,
                  'data-cm-audit-row': '',
                  ...(ok ? {} : { 'data-bad': '' }),
                },
                  h('span', { 'data-cm-mono': '' }, clockText(row.ts || row.at)),
                  h('span', null, h('span', { 'data-cm-audit-tag': '', ...(row.principal === 'panel' ? { 'data-panel': '' } : {}) }, row.principal || '?')),
                  h('span', { 'data-cm-mono': '', title: String(row.action || '') }, String(row.action || '—')),
                  h('span', { title: target }, target || '—'),
                  h('span', {
                    title: row.detail && row.detail.args ? String(row.detail.args) : '',
                    'data-cm-dim': '',
                  },
                    (row.detail && row.detail.intent)
                      ? String(row.detail.intent) + (row.detail.reversibleText ? ' · ' + row.detail.reversibleText : '')
                      : '—'),
                  h('span', null, ok ? 'ok' : String(row.error || row.result || 'fail')))
              }))),
    h(TrashPane))
}

// 顶部五段：两套运行时各占一页，宿主网络、能力体检、审计各自独立。
// 体检单独一页而不是塞进 Podman：它探的是「这台机能不能做某件事」（subuid / uidmap / 驱动 /
// cgroup / linger），跟哪个运行时归属无关，挂在某一页底下会让人以为只管那一边。

/* ───────────────────── 终端（xterm.js + WebSocket） ───────────────────── */

let xtermPromise = null
let fitPromise = null

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = src
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('加载失败：' + src))
    document.head.appendChild(script)
  })
}

function ensureXterm() {
  if (window.Terminal) return Promise.resolve()
  if (xtermPromise) return xtermPromise
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = API + '/static/xterm/xterm.css'
  document.head.appendChild(link)
  xtermPromise = loadScript(API + '/static/xterm/xterm.js').then(() => {
    if (!window.Terminal) throw new Error('xterm.js 加载了但没有 window.Terminal')
  })
  return xtermPromise
}

function ensureFit() {
  if (window.FitAddon && window.FitAddon.FitAddon) return Promise.resolve()
  if (fitPromise) return fitPromise
  fitPromise = loadScript(API + '/static/xterm/addon-fit.js').then(() => {
    if (!window.FitAddon || !window.FitAddon.FitAddon) throw new Error('addon-fit 加载了但没挂上 FitAddon')
  })
  return fitPromise
}

/**
 * 从 DSH 的主题令牌里取一套 xterm 配色。
 * 令牌本身是亮/暗双套定义（body / body[data-ds-dark-theme]），所以这里不用判主题，
 * 换主题时重新读一次就行 —— 见下面的 MutationObserver。
 */
function readTermTheme() {
  const fallback = {
    background: '#101114',
    foreground: '#e6e6e6',
    cursor: '#e6e6e6',
    selectionBackground: 'rgba(128,128,128,.3)',
  }
  if (typeof window === 'undefined' || !document.body) return fallback
  const style = window.getComputedStyle(document.body)
  const read = (name, fb) => {
    const value = (style.getPropertyValue(name) || '').trim()
    return value || fb
  }
  return {
    background: read('--dsw-alias-bg-layer-1', fallback.background),
    foreground: read('--dsw-alias-label-primary', fallback.foreground),
    cursor: read('--dsw-alias-label-primary', fallback.cursor),
    selectionBackground: read('--dsw-alias-interactive-bg-hover-accent', fallback.selectionBackground),
    // 亮色主题下终端是白底，xterm 默认那套深色 ANSI 调色板会看不见（尤其黄和青色），
    // 所以把常用的几个换成 DSH 自己的静态色板。
    black: read('--dsw-static-neutral-bluish-1000', '#0f1115'),
    red: read('--dsw-static-red-600', '#dc2626'),
    green: read('--dsw-static-green-500', '#22c55e'),
    yellow: read('--dsw-static-amber-600', '#dd8629'),
    blue: read('--dsw-static-blue-600', '#2563eb'),
    magenta: read('--dsw-static-violet-600', '#7c3aed'),
    cyan: read('--dsw-static-blue-400', '#60a5fa'),
    white: read('--dsw-static-neutral-bluish-00', '#ffffff'),
    brightBlack: read('--dsw-alias-label-tertiary', '#8b9096'),
  }
}

function terminalSocketUrl(nodeId, name) {
  const scheme = window.location.protocol === 'https:' ? 'wss' : 'ws'
  // 查询参数名还是 ref（后端接口约定），传进来的是容器名
  const query = '?node=' + encodeURIComponent(nodeId) + '&ref=' + encodeURIComponent(name)
  return scheme + '://' + window.location.host + API + '/terminal' + query
}

function terminalStreamUrl(nodeId, name) {
  const query = '?node=' + encodeURIComponent(nodeId) + '&ref=' + encodeURIComponent(name)
  return API + '/terminal-stream' + query
}

export function TerminalPane({ nodeId, name }) {
  // 字号偏好：常量与读写都收在函数体内 —— TerminalPane 要能被整段抽出来单独渲染
  // （react-ref 测试走的就是这条路），模块级依赖放外面会变成未定义变量。
  const TERM_SIZE_KEY = 'cm-terminal-font-size'
  const TERM_MIN_SIZE = 11
  const TERM_MAX_SIZE = 20
  const TERM_DEFAULT_SIZE = 13

  const readTermFontSize = () => {
    try {
      const saved = Number(window.localStorage.getItem(TERM_SIZE_KEY))
      if (Number.isFinite(saved) && saved >= TERM_MIN_SIZE && saved <= TERM_MAX_SIZE) return saved
    } catch { /* localStorage 被禁（SSR 也没有 window）就用默认 */ }
    return TERM_DEFAULT_SIZE
  }

  const saveTermFontSize = (size) => {
    try { window.localStorage.setItem(TERM_SIZE_KEY, String(size)) } catch { /* 忽略 */ }
  }

  const hostRef = React.useRef(null)
  // 实例都挂 ref 上：字号、清屏、全屏要直接摸到它们，但不该触发重建（重建会断连接）。
  const termRef = React.useRef(null)
  const fitRef = React.useRef(null)
  const socketRef = React.useRef(null)
  const streamSessionRef = React.useRef(null)
  const inputChainRef = React.useRef(Promise.resolve())
  const [fontSize, setFontSize] = React.useState(() => readTermFontSize())
  const [full, setFull] = React.useState(false)
  const [state, setState] = React.useState('loading')
  const [message, setMessage] = React.useState('')
  const [tick, setTick] = React.useState(0)

  // 建实例时读一次；之后改字号走 options，不动 deps。
  const sizeRef = React.useRef(fontSize)
  sizeRef.current = fontSize

  React.useEffect(() => { saveTermFontSize(fontSize) }, [fontSize])

  // 改字号后必须重新 fit，否则右下角空一块或者被裁。
  React.useEffect(() => {
    const term = termRef.current
    if (!term) return
    try { term.options.fontSize = fontSize } catch { /* 忽略 */ }
    try { fitRef.current?.fit() } catch { /* 忽略 */ }
  }, [fontSize])

  // 全屏时 Esc 退出。
  React.useEffect(() => {
    if (!full) return undefined
    const onKey = (event) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setFull(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [full])

  React.useEffect(() => {
    let disposed = false
    let term = null
    let fit = null
    let socket = null
    let observer = null
    let themeWatcher = null
    let streamController = null
    let streamReader = null

    const fail = (text) => {
      if (disposed) return
      setState('error')
      setMessage(text)
    }

    const sendInput = (data) => {
      const live = socketRef.current
      if (live && live.readyState !== 1) return
      if (live) {
        try { live.send(JSON.stringify({ type: 'input', data })) } catch { /* 连接刚好断了，丢掉这次输入 */ }
        return
      }
      const sessionId = streamSessionRef.current
      if (!sessionId) return
      const body = JSON.stringify({ type: 'input', data })
      const previous = inputChainRef.current || Promise.resolve()
      const next = previous.catch(() => {}).then(async () => {
        if (disposed) return
        const id = streamSessionRef.current
        if (!id) return
        const response = await fetch(API + '/terminal-input?session=' + encodeURIComponent(id), {
          method: 'POST',
          credentials: 'same-origin',
          headers: { ...baseHeaders(), 'content-type': 'application/json' },
          body,
        })
        if (!response.ok) {
          const payload = await response.json().catch(() => ({}))
          const error = payload && payload.error ? payload.error : {}
          throw new Error(error.message || ('输入写不进去：HTTP ' + response.status))
        }
        await response.json().catch(() => {})
      })
      inputChainRef.current = next.catch(() => {})
      next.catch((error) => {
        if (disposed) return
        fail('终端输入失败：' + (error && error.message ? error.message : String(error)))
      })
    }

    Promise.all([ensureXterm(), ensureFit()])
      .then(() => {
        if (disposed || !hostRef.current) return
        term = new window.Terminal({
          theme: readTermTheme(),
          cursorBlink: true,
          cursorStyle: 'block',
          fontSize: sizeRef.current,
          lineHeight: 1.2,
          fontFamily: "'JetBrains Mono','Cascadia Code',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace",
          scrollback: 5000,
          allowProposedApi: false,
          macOptionIsMeta: true,
          rightClickSelectsWord: true,
        })
        termRef.current = term
        fit = new window.FitAddon.FitAddon()
        fitRef.current = fit
        try { term.loadAddon(fit) } catch { /* addon 没挂上也还能用，只是不自动缩放 */ }
        try {
          term.open(hostRef.current)
        } catch (openError) {
          fail('xterm 挂不到容器上：' + (openError && openError.message ? openError.message : String(openError)))
          return
        }
        try { fit.fit() } catch { /* 还没布局好，稍后再试 */ }

        // xterm 会把按键直接喂给 PTY，Ctrl+Shift+C/V 得自己拦下来，
        // 否则浏览器那边的复制粘贴永远轮不到。
        term.attachCustomKeyEventHandler((event) => {
          if (event.type !== 'keydown') return true
          const key = String(event.key || '').toLowerCase()
          if (event.ctrlKey && event.shiftKey && key === 'c') {
            const picked = term.getSelection()
            if (picked) {
              try { navigator.clipboard.writeText(picked) } catch { /* 没权限就算了，还能手动选 */ }
              try { term.clearSelection() } catch { /* 忽略 */ }
            }
            return false
          }
          if (event.ctrlKey && event.shiftKey && key === 'v') {
            try {
              navigator.clipboard.readText().then(text => { if (text) sendInput(text) }).catch(() => { /* 没权限 */ })
            } catch { /* 忽略 */ }
            return false
          }
          return true
        })

        const applyFrame = (frame) => {
          if (disposed || !frame || typeof frame.type !== 'string') return
          if (frame.type === 'data' && typeof frame.data === 'string') {
            try { term.write(frame.data) } catch (writeError) {
              fail('终端写入失败：' + (writeError && writeError.message ? writeError.message : String(writeError)))
            }
            return
          }
          if (frame.type === 'ready') {
            setState('ready')
            try { term.focus() } catch { /* 忽略 */ }
            return
          }
          if (frame.type === 'error') {
            fail(frame.message || '终端出错')
            return
          }
          if (frame.type === 'exit') {
            term.write('\r\n[进程已退出' + (frame.code != null ? '，code=' + frame.code : '') + ']\r\n')
            setState('closed')
            return
          }
        }

        const startStream = () => {
          if (disposed) return
          streamSessionRef.current = null
          streamController = new AbortController()
          void (async () => {
            try {
              const response = await fetch(terminalStreamUrl(nodeId, name), {
                credentials: 'same-origin',
                headers: baseHeaders(),
                signal: streamController.signal,
              })
              if (disposed) return
              if (!response.ok || !response.body) {
                const payload = await response.json().catch(() => ({}))
                const error = payload && payload.error ? payload.error : {}
                throw new Error(error.message || ('HTTP ' + response.status))
              }
              const sessionId = response.headers.get('x-terminal-session')
              if (!sessionId) throw new Error('服务端没有返回终端会话号。')
              if (disposed) return
              streamSessionRef.current = sessionId
              const reader = response.body.getReader()
              streamReader = reader
              const decoder = new TextDecoder()
              let buffer = ''
              while (!disposed) {
                const { value, done } = await reader.read()
                if (done) break
                buffer += decoder.decode(value, { stream: true })
                let newline = buffer.indexOf('\n')
                while (newline >= 0) {
                  const line = buffer.slice(0, newline)
                  buffer = buffer.slice(newline + 1)
                  if (line.trim()) {
                    try { applyFrame(JSON.parse(line)) } catch { /* 坏帧跳过 */ }
                  }
                  newline = buffer.indexOf('\n')
                }
              }
              const tail = (buffer + decoder.decode()).trim()
              if (tail) {
                try { applyFrame(JSON.parse(tail)) } catch { /* 忽略残帧 */ }
              }
              if (!disposed) setState((prev) => (prev === 'error' ? prev : 'closed'))
            } catch (error) {
              if (disposed || (error && error.name === 'AbortError')) return
              fail('终端流断开：' + (error && error.message ? error.message : String(error)))
            }
          })()
        }

        const startSocket = () => {
          let wsOpened = false
          let fallingBack = false
          const ws = new WebSocket(terminalSocketUrl(nodeId, name))
          socket = ws
          socketRef.current = ws
          ws.onopen = () => {
            if (disposed) return
            wsOpened = true
            setState('ready')
            try {
              ws.send(JSON.stringify({ type: 'resize', cols: term.cols, rows: term.rows }))
            } catch { /* 忽略 */ }
            try { term.focus() } catch { /* 忽略 */ }
          }
          ws.onmessage = (event) => {
            let frame = null
            try { frame = JSON.parse(event.data) } catch { return }
            applyFrame(frame)
          }
          ws.onerror = () => {
            if (disposed) return
            if (!wsOpened && !fallingBack) {
              // 有些环境（尤其桌面端）拿不到带凭证的 WebSocket，退回 fetch 流。
              fallingBack = true
              try { ws.close() } catch { /* 忽略 */ }
              if (socket === ws) {
                socket = null
                socketRef.current = null
              }
              startStream()
              return
            }
            fail('WebSocket 连不上（可能被反代挡了，或者会话过期）')
          }
          ws.onclose = () => {
            if (disposed || fallingBack) return
            setState((prev) => (prev === 'error' ? prev : 'closed'))
          }
        }

        if (window.location.protocol === 'dsh-app:') startStream()
        else startSocket()

        term.onData(sendInput)

        if (typeof ResizeObserver === 'function') {
          observer = new ResizeObserver(() => {
            try { fit.fit() } catch { /* 忽略 */ }
          })
          observer.observe(hostRef.current)
        }

        if (typeof MutationObserver === 'function' && document.body) {
          themeWatcher = new MutationObserver(() => {
            if (disposed || !term) return
            try { term.options.theme = readTermTheme() } catch { /* 忽略 */ }
          })
          themeWatcher.observe(document.body, { attributes: true, attributeFilter: ['data-ds-dark-theme'] })
        }
      })
      .catch((error) => fail(error && error.message ? error.message : String(error)))

    return () => {
      disposed = true
      streamSessionRef.current = null
      inputChainRef.current = Promise.resolve()
      if (streamController) { try { streamController.abort() } catch { /* 忽略 */ } }
      if (streamReader) { try { streamReader.cancel().catch(() => {}) } catch { /* 忽略 */ } }
      if (observer) { try { observer.disconnect() } catch { /* 忽略 */ } }
      if (themeWatcher) { try { themeWatcher.disconnect() } catch { /* 忽略 */ } }
      if (socket) { try { socket.close() } catch { /* 忽略 */ } }
      if (term) { try { term.dispose() } catch { /* 忽略 */ } }
      termRef.current = null
      fitRef.current = null
      socketRef.current = null
    }
  }, [nodeId, name, tick])

  const statusLabel = state === 'ready' ? '已连接' : state === 'loading' ? '连接中…' : state === 'closed' ? '已断开' : '出错了'
  const statusTag = state === 'ready' ? { 'data-ok': '' } : state === 'error' ? { 'data-bad': '' } : state === 'closed' ? { 'data-warn': '' } : {}
  const canNarrow = fontSize > TERM_MIN_SIZE
  const canWiden = fontSize < TERM_MAX_SIZE

  const overlay = state === 'ready' ? null : h('div',
    { 'data-cm-term-overlay': '', ...(state === 'error' ? { 'data-bad': '' } : {}) },
    h('div', { 'data-cm-overlay-title': '' }, state === 'loading' ? '连接中…' : state === 'closed' ? '连接已断开' : '连不上'),
    h('div', { 'data-cm-overlay-msg': '' },
      state === 'loading'
        ? '正在打开容器内的 shell…'
        : state === 'error'
          ? (message || '未知错误')
          : '可能是容器停了、会话过期，或者反代把连接掐了。'),
    h('button', {
      'data-cm-btn': '', 'data-primary': '', type: 'button',
      onClick: () => setTick(value => value + 1),
    }, '重新连接'))

  return h('div', { 'data-cm-term-wrap': '', ...(full ? { 'data-cm-full': '' } : {}) },
    h('div', { 'data-cm-term-bar': '' },
      h('span', { 'data-cm-tag': '', ...statusTag }, statusLabel),
      h('span', { 'data-cm-dim': '', style: { fontSize: 'var(--cm-f-xs)' } }, name + ' · 容器内 shell'),
      h('div', { 'data-cm-grow': '' }),
      h('div', { 'data-cm-term-bar-group': '' },
        h('button', { type: 'button', title: '缩小字号', disabled: !canNarrow, onClick: () => setFontSize(value => Math.max(TERM_MIN_SIZE, value - 1)) }, 'A−'),
        h('span', { 'data-cm-term-size': '' }, String(fontSize)),
        h('button', { type: 'button', title: '放大字号', disabled: !canWiden, onClick: () => setFontSize(value => Math.min(TERM_MAX_SIZE, value + 1)) }, 'A＋')),
      h('div', { 'data-cm-term-bar-group': '' },
        h('button', { type: 'button', title: '清屏（只清显示，不动 shell 的历史）', onClick: () => { try { termRef.current?.clear() } catch { /* 忽略 */ } } }, '清屏'),
        h('button', { type: 'button', title: full ? '退出全屏（Esc）' : '全屏', onClick: () => setFull(value => !value) }, full ? '还原' : '全屏'),
        h('button', { type: 'button', title: '重新连接', onClick: () => setTick(value => value + 1) }, '重连'))),
    h('div', { 'data-cm-term': '', ref: hostRef }, overlay))
}
