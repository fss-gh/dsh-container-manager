export function stateTone(state) {
  const text = String(state || '').toLowerCase()
  if (text === 'running' || text === 'up') return 'on'
  // 自己崩掉 / 被 OOM 杀掉的，跟「手动停掉」不是一个性质。
  if (text === 'dead' || text === 'error' || text === 'oomkilled' || text === 'failed') return 'bad'
  // 正在切换：重启 / 启动 / 停止 / 暂停 / 删除 —— 都是瞬态。
  if (/^(restarting|starting|stopping|pausing|unpausing|removing|created|configured|paused|frozen)$/.test(text)) return 'warn'
  return 'off'
}

/**
 * 容器 → 色调。退出码非 0 的「已退出」是崩的，不是停的。
 * podman 的 137 是 OOM/被 SIGKILL，139 是段错误 —— 这两个数字值得直接露在脸上。
 */
export function containerTone(container) {
  const tone = stateTone(container && container.state)
  const code = container && container.exitCode
  if (tone === 'off' && code !== null && code !== undefined && Number(code) !== 0) return 'bad'
  return tone
}

/** 退出码 → 一句人话。只解释能确定的，猜的不说。 */
export function exitCodeHint(code) {
  const n = Number(code)
  if (!Number.isFinite(n) || n === 0) return ''
  if (n === 137) return '被 SIGKILL（常见于内存超限）'
  if (n === 139) return '段错误 SIGSEGV'
  if (n === 143) return '被 SIGTERM 终止'
  if (n === 126) return '命令不可执行'
  if (n === 127) return '命令不存在'
  return ''
}
/**
 * 退出码 → 一个短标签，跟在数字后面。
 * 只写**确定**的信号名：137 就是 SIGKILL，至于它是不是 OOM 杀的，
 * 那个猜测留在 exitCodeHint 的 title 里，不在界面上当结论。
 */
export function exitCodeShort(code) {
  const n = Number(code)
  if (!Number.isFinite(n) || n === 0) return ''
  if (n === 137) return 'SIGKILL'
  if (n === 139) return 'SIGSEGV'
  if (n === 143) return 'SIGTERM'
  if (n === 126) return 'EACCES'
  if (n === 127) return 'ENOENT'
  return ''
}

/** 状态词的显示名。容器状态在接口里是英文，中文运维台不该把它原样丢到界面上。 */
export const STATE_LABELS = {
  running: '运行中',
  up: '运行中',
  exited: '已退出',
  stopped: '已停止',
  paused: '已暂停',
  pausing: '暂停中',
  unpausing: '恢复中',
  frozen: '已冻结',
  created: '未启动',
  configured: '未启动',
  restarting: '重启中',
  starting: '启动中',
  stopping: '停止中',
  removing: '删除中',
  dead: '异常退出',
  error: '异常',
  failed: '失败',
  oomkilled: '内存超限被杀',
}

export function stateLabel(state) {
  const text = String(state || '').toLowerCase()
  return STATE_LABELS[text] ?? (text || '未知')
}

export function containerIps(container) {
  return (container.networks ?? []).map(network => network.ip).filter(Boolean)
}


export const CPU_HISTORY = new Map()
export const CPU_SAMPLES = 3

export function pushCpuSamples(byNode) {
  for (const [nodeId, value] of byNode) {
    const rows = value && Array.isArray(value.containers) ? value.containers : []
    for (const row of rows) {
      const key = nodeId + '/' + row.name
      const series = CPU_HISTORY.get(key) || []
      series.push(Number(row.cpuPercent) || 0)
      while (series.length > CPU_SAMPLES) series.shift()
      CPU_HISTORY.set(key, series)
    }
  }
}

/** 三次采样判走向：差 1.5 个百分点以内算平。 */
export function trendOf(series) {
  const list = Array.isArray(series) ? series.map(Number).filter(Number.isFinite) : []
  if (list.length < 2) return null
  const delta = list[list.length - 1] - list[0]
  const span = list.length + ' 次采样'
  if (delta > 1.5) return { dir: 'up', text: '↗', title: '近 ' + span + '在涨' }
  if (delta < -1.5) return { dir: 'down', text: '↘', title: '近 ' + span + '在落' }
  return { dir: 'flat', text: '→', title: '近 ' + span + '基本持平' }
}

/*
 * 宿主负载的环形缓冲：10 秒一个点、最多 20 个（约 3 分钟）。
 *
 * 和容器 CPU 那条「只给箭头不给曲线」不冲突：容器是每台一个数组、采样 10 秒一次，
 * 每条曲线的起伏大半来自采样间隔，画出来是假毛刺；这里一台机一个数、x 轴等距、
 * 点还够密，折线才真的在描述负载。少于 2 点不画 —— 一个点连不成线。
 */
export const LOAD_HISTORY = []
export const LOAD_SAMPLES = 20

export function pushHostLoad(byNode) {
  for (const value of byNode.values()) {
    const host = value && value.host
    const one = host && host.ok && host.load ? Number(host.load.one) : NaN
    if (!Number.isFinite(one)) continue
    LOAD_HISTORY.push(one)
    while (LOAD_HISTORY.length > LOAD_SAMPLES) LOAD_HISTORY.shift()
    return
  }
}
/**
 * 实时占用：按节点批量取，返回 Map<节点 id, {value, problem, rows, byName}>。
 * 左侧列表是所有节点混在一起显示的，所以每个节点各要一份 ——
 * 以前只取 podman 那一份，LXC 行就永远空着。
 */

export function sizeText(bytes) {
  const value = Number(bytes)
  if (!Number.isFinite(value) || value <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let size = value
  let index = 0
  while (size >= 1024 && index < units.length - 1) { size /= 1024; index += 1 }
  return (size >= 100 ? Math.round(size) : Math.round(size * 10) / 10) + ' ' + units[index]
}

/**
 * 秒数 → 中文短时长：`2天14小时` / `3小时20分` / `5分` / `42秒`。
 *
 * 只给两级精度：看运行时长是为了判断「刚重启过没 / 跑了多久」，给到秒是噪声。
 * 拿不到合法秒数（undefined / NaN / 负数）就返回空串，让调用方整段不显示 —— 不编。
 */
export function formatUptime(seconds) {
  // null / undefined / 空串是「没有这个数据」，不是「0 秒」—— 后者会显示成
  // 「已运行 0秒」，看着像刚启动，其实是根本没读到 startedAt。
  if (seconds === null || seconds === undefined || seconds === '') return ''
  const total = Math.floor(Number(seconds))
  if (!Number.isFinite(total) || total < 0) return ''
  const days = Math.floor(total / 86400)
  const hours = Math.floor((total % 86400) / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  if (days > 0) return days + '天' + (hours ? hours + '小时' : '')
  if (hours > 0) return hours + '小时' + (minutes ? minutes + '分' : '')
  if (minutes > 0) return minutes + '分'
  return (total % 60) + '秒'
}
/** 把文本存成文件：DSH 里没有文件对话框，用 Blob + a[download]。 */
export function downloadText(filename, text) {
  try {
    const blob = new Blob([String(text ?? '')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 4000)
  } catch {
    // 存不下来就算了，别影响页面
  }
}

/** 提交镜像时用的默认名字：local/<容器>:<年月日-时分>。 */
export function stampName(containerName) {
  const now = new Date()
  const pad = (value) => String(value).padStart(2, '0')
  const day = now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate())
  const time = pad(now.getHours()) + pad(now.getMinutes())
  return 'local/' + String(containerName || 'container') + ':' + day + '-' + time
}

/**
 * 一条细进度条：75% 起黄，90% 起红。
 *
 * `tick` 是可选的第二阈值刻度（0–100），只在确实存在第二个上限时才传
 * —— 比如 podman 的 memory-reservation 比 memory 小。没有第二阈值就不画，
 * 画在 100% 位置等于装饰，会让读者以为那里另有一条线。
 * `tall` 把轨道从 3px 抬到 6px，用在真正要看的水位线上。
 */
/**
 * 宿主负载折线：只连真实采样点，不插值、不平滑、不做面积阴影以外的装饰。
 * 点少于 2 个直接不渲染 —— 一个点画成折线是在骗人。
 */
/**
 * 宿主负载历史：来自服务端采样器落的 NDJSON，不是内存环。
 * 一分钟取一次就够 —— 新点最快也要 30 秒才产生一个。
 */

export const JOB_STATE_TEXT = {
  queued: '排队',
  running: '跑着',
  done: '完成',
  failed: '失败',
  cancelled: '已取消',
  interrupted: '被中断',
}

/** 任务行上的时间：只到秒，别跟审计那套「月-日 时:分:秒」混用。 */
export function jobClock(iso) {
  const at = Date.parse(iso)
  if (!Number.isFinite(at)) return String(iso ?? '')
  const date = new Date(at)
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`
}

export function expiryText(iso) {
  const left = Date.parse(iso) - Date.now()
  if (!Number.isFinite(left)) return ''
  if (left <= 0) return '已过期'
  const seconds = Math.round(left / 1000)
  if (seconds < 60) return `${seconds} 秒后过期`
  return `${Math.round(seconds / 60)} 分钟后过期`
}


export function formatBytesShort(bytes) {
  const value = Number(bytes)
  if (!Number.isFinite(value) || value <= 0) return ''
  for (const [suffix, size] of [['g', 1024 ** 3], ['m', 1024 ** 2], ['k', 1024]]) {
    if (value >= size && value % size === 0) return (value / size) + suffix
  }
  return String(value)
}

// cpuset.cpus 的写法（"0-3" / "0,2,4" / "0"）换算成核数，只用于把现值填回输入框。
export function cpusetCount(text) {
  const raw = String(text ?? '').trim()
  if (!raw) return ''
  let total = 0
  for (const part of raw.split(',')) {
    const piece = part.trim()
    if (!piece) continue
    if (piece.includes('-')) {
      const bounds = piece.split('-').map(item => Number(item))
      if (Number.isFinite(bounds[0]) && Number.isFinite(bounds[1]) && bounds[1] >= bounds[0]) total += bounds[1] - bounds[0] + 1
    } else if (Number.isFinite(Number(piece))) {
      total += 1
    }
  }
  return total > 0 ? String(total) : ''
}

// 实时占用的可读化：四舍五入，不像 formatBytesShort 那样只认整倍数。
// 空值不能返回 '0' —— 调用方拿它判断「不限 / 没设」，转成 0 会骗人。
export function humanBytes(bytes) {
  if (bytes === '' || bytes === null || bytes === undefined) return ''
  const value = Number(bytes)
  if (!Number.isFinite(value) || value < 0) return ''
  if (value >= 1024 ** 3) return (value / 1024 ** 3).toFixed(1).replace(/\.0$/, '') + 'g'
  if (value >= 1024 ** 2) return Math.round(value / 1024 ** 2) + 'm'
  if (value >= 1024) return Math.round(value / 1024) + 'k'
  return String(value)
}

// cpu.max 是「配额 周期」，面板按核数展示：50000 100000 = 0.5 核。
export function cpuQuotaFromMax(text) {
  const parts = String(text ?? '').trim().split(/\s+/)
  if (parts.length < 2) return ''
  const quota = Number(parts[0])
  const period = Number(parts[1])
  if (!Number.isFinite(quota) || !Number.isFinite(period) || period <= 0) return ''
  return String(Math.round((quota / period) * 100) / 100)
}

// io.weight 读出来是「default 100」或「8:0 200」，面板只认 default 那一档。
export function ioWeightValue(text) {
  const match = /default\s+(\d+)/.exec(String(text ?? ''))
  return match ? match[1] : ''
}

// 把「现有容器」翻成创建表单的初值。环境变量只有键名（面板不读值），所以值留空让用户填。
export function draftFrom(container, detail) {
  const d = detail || {}
  const portsText = (d.ports || [])
    .filter(item => item && item.hostPort)
    .map(item => (item.hostIp ? item.hostIp + ':' : '') + item.hostPort + ':' + item.containerPort + (item.protocol && item.protocol !== 'tcp' ? '/' + item.protocol : ''))
    .join('\n')
  const volumesText = (d.mounts || [])
    .filter(item => item && item.source && item.destination)
    .map(item => item.source + ':' + item.destination + (item.rw === false ? ':ro' : ''))
    .join('\n')
  const envText = Array.isArray(d.envKeys) ? d.envKeys.map(key => key + '=').join('\n') : ''
  const draft = {
    at: Date.now(),
    nodeId: container.nodeId,
    name: '',
    image: d.image || container.image || '',
    network: d.networks && d.networks.length === 1 ? d.networks[0].name : '',
    portsText,
    envText,
    volumesText,
    commandText: Array.isArray(d.command) ? d.command.join(' ') : '',
    restart: d.restartPolicy && d.restartPolicy.Name && d.restartPolicy.Name !== 'no' ? d.restartPolicy.Name : 'no',
    memory: d.limits && d.limits.memory ? formatBytesShort(d.limits.memory) : '',
    cpus: d.limits && d.limits.cpus ? String(d.limits.cpus) : '',
  }
  if (container.runtime === 'lxc' || (d.nics && d.nics.length > 0)) {
    const nic = (d.nics || [])[0]
    draft.distro = container.template ? String(container.template).split('/')[0] : undefined
    draft.release = container.template ? String(container.template).split('/')[1] : undefined
    draft.arch = container.template ? String(container.template).split('/')[2] : undefined
    draft.lxcNet = nic && nic.link ? nic.link : 'lxcbr0'
    draft.ipMode = nic && nic.ipv4 && nic.ipv4.address ? 'static' : 'dhcp'
    draft.ipAddress = nic && nic.ipv4 && nic.ipv4.address ? nic.ipv4.address : ''
    draft.autostart = Boolean(d.autostart)
  }
  return draft
}


export const SECRET_ENV_KEY = /(SECRET|KEY|PASS|TOKEN|PWD|AUTH|CREDENTIAL)/i
// 这些键名里带着「像秘密」的词，值却是数字、枚举或地址，糊掉只是让人看不清配置：
// TOKEN_EXPIRY=3600、AUTH_MODE=oauth、PASSWORD_MIN_LEN=8 都曾被误伤。
export const NOT_SECRET_KEY = /(_EXPIRY|_TTL|_TIMEOUT|_MS|_SECONDS?|_COUNT|_LEN|_LENGTH|_SIZE|_URL|_URI|_MODE|_ENABLED|_ENABLE|_TYPE|_NAME|_PATH|_PORT|_HOST|_FILE|_DIR|_MAX|_MIN|_AGE|_AT|_INTERVAL|_RETRY)$/i
export function isSecretKey(key) {
  const text = String(key || '')
  if (NOT_SECRET_KEY.test(text)) return false
  return SECRET_ENV_KEY.test(text)
}

/** 重建会牵动的字段，以及它们在界面上叫什么。 */
export const REBUILD_FIELDS = [
  ['ports', '端口映射'],
  ['volumes', '挂载点'],
  ['env', '环境变量'],
  ['restart', '重启策略'],
  ['command', '启动命令'],
  ['entrypoint', 'entrypoint'],
  ['network', '网络模式'],
  ['hostname', '主机名'],
  ['user', '运行用户'],
  ['workdir', '工作目录'],
  ['privileged', '特权模式'],
  ['autoRemove', '退出后自动删除'],
  ['pidsLimit', 'PID 上限'],
  ['capAdd', '新增 capabilities'],
  ['capDrop', '丢弃 capabilities'],
  ['securityOpt', '安全选项'],
]

/** 一个字段在两版之间怎么读：数组数条目，布尔说开关，其它原样。 */
export function draftValueText(value) {
  if (Array.isArray(value)) return value.length + " 项"
  if (typeof value === "boolean") return value ? "开" : "关"
  const text = value === undefined || value === null ? "" : String(value).trim()
  return text === '' ? '（空）' : text
}

/** 环境变量的差量单独算：只说「改了几项」不够，得说清增/改/删。 */
export function envDiff(before, after) {
  const toMap = (rows) => {
    const map = new Map()
    for (const row of Array.isArray(rows) ? rows : []) {
      const key = String((row && row.key) || "").trim()
      if (key) map.set(key, String(row.value === undefined || row.value === null ? "" : row.value))
    }
    return map
  }
  const a = toMap(before)
  const b = toMap(after)
  let added = 0
  let changed = 0
  let removed = 0
  for (const [key, value] of b) {
    if (!a.has(key)) added += 1
    else if (a.get(key) !== value) changed += 1
  }
  for (const key of a.keys()) if (!b.has(key)) removed += 1
  const parts = []
  if (added) parts.push('新增 ' + added)
  if (changed) parts.push('修改 ' + changed)
  if (removed) parts.push('删除 ' + removed)
  return parts.join(' · ') || '无变化'
}

/**
 * 草稿与基线的差量。空数组 = 没有改动 = 重建按钮该是灰的。
 * 不做字符级 diff：容器配置本来就是结构化键值，说清「哪几项变了」最有用。
 */
export function diffDraft(baseline, draft) {
  if (!baseline || !draft) return []
  const out = []
  for (const [key, label] of REBUILD_FIELDS) {
    const a = baseline[key]
    const b = draft[key]
    if (JSON.stringify(a === undefined ? null : a) === JSON.stringify(b === undefined ? null : b)) continue
    out.push({
      key,
      label,
      before: key === 'env' ? draftValueText(a) : draftValueText(a),
      after: key === 'env' ? envDiff(a, b) : draftValueText(b),
    })
  }
  return out
}

/** 复制纯文本到剪贴板：优先 Clipboard API，非 HTTPS 局域网环境退回离屏 textarea + execCommand，返回是否成功。 */
export async function copyText(text) {
  const value = String(text ?? '')
  if (!value) return false
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(value)
      return true
    }
  } catch {
    // 非安全上下文或权限受限时走下面兜底
  }
  if (typeof document === 'undefined' || !document.body) return false
  const box = document.createElement('textarea')
  box.value = value
  box.setAttribute('readonly', '')
  box.style.position = 'fixed'
  box.style.opacity = '0'
  box.style.pointerEvents = 'none'
  document.body.appendChild(box)
  try {
    box.focus()
    box.select()
    return Boolean(document.execCommand && document.execCommand('copy'))
  } catch {
    return false
  } finally {
    box.remove()
  }
}


export function parsePortLines(text) {
  const out = []
  for (const raw of String(text || '').split('\n')) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const slash = line.split('/')
    const left = slash[0]
    const protocol = String(slash[1] || 'tcp').trim().toLowerCase()
    if (protocol !== 'tcp' && protocol !== 'udp') throw new Error('端口协议只支持 tcp/udp：' + line)
    const parts = String(left).split(':').map(part => part.trim())
    const port = { containerPort: 0, protocol }
    if (parts.length === 1) {
      port.containerPort = Number(parts[0])
    } else if (parts.length === 2) {
      port.hostPort = Number(parts[0])
      port.containerPort = Number(parts[1])
    } else if (parts.length === 3) {
      port.hostIp = parts[0]
      port.hostPort = Number(parts[1])
      port.containerPort = Number(parts[2])
    } else {
      throw new Error('端口行看不懂：' + line + '（写成 8080:80 或 8080:80/udp）')
    }
    if (!Number.isInteger(port.containerPort) || port.containerPort <= 0) throw new Error('容器端口看不懂：' + line)
    if (port.hostPort !== undefined && (!Number.isInteger(port.hostPort) || port.hostPort <= 0)) throw new Error('宿主端口看不懂：' + line)
    out.push(port)
  }
  return out
}

export function parseEnvLines(text) {
  const out = {}
  for (const raw of String(text || '').split('\n')) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const index = line.indexOf('=')
    if (index <= 0) throw new Error('环境变量要写成 KEY=VALUE：' + line)
    out[line.slice(0, index).trim()] = line.slice(index + 1)
  }
  return out
}

export function parseVolumeLines(text) {
  const out = []
  for (const raw of String(text || '').split('\n')) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const parts = line.split(':')
    if (parts.length < 2 || !parts[0] || !parts[1]) throw new Error('挂载要写成 /宿主:/容器[:ro]：' + line)
    const volume = { source: parts[0], destination: parts[1] }
    if (parts.length > 2 && String(parts[2]).trim() === 'ro') volume.ro = true
    out.push(volume)
  }
  return out
}


export function randomMac() {
  const tail = Array.from({ length: 3 }, () =>
    Math.floor(Math.random() * 256).toString(16).padStart(2, '0'))
  return '00:16:3e:' + tail.join(':')
}

export const MAC_RE = /^([0-9a-fA-F]{2}:){5}[0-9a-fA-F]{2}$/

/** 后端自动避让换掉的 MAC，编成一句人话；没换过就返回空串。 */
export function macSwapText(swaps) {
  if (!Array.isArray(swaps) || swaps.length === 0) return ''
  return '　MAC 撞车已自动避让：' + swaps
.map(one => (one.from + ' 归 ' + one.owner + '，换成 ' + one.to))
.join('；') + '。'
}


export const FILE_VIEW_LIMIT = 8 * 1024 * 1024

export function fileParentOf(path) {
  if (!path || path === '/') return '/'
  const cut = String(path).lastIndexOf('/')
  return cut <= 0 ? '/' : String(path).slice(0, cut)
}

/** 二进制文件下载：base64 → Blob，走 a[download]。 */
export function downloadBytes(name, base64) {
  try {
    const binary = atob(String(base64 ?? ''))
    const bytes = new Uint8Array(binary.length)
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index)
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/octet-stream' }))
    const link = document.createElement('a')
    link.href = url
    link.download = name || 'download.bin'
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 4000)
  } catch { /* 浏览器不让下载就算了，文件还在容器里 */ }
}


export const AUDIT_FILTERS = [
  ['all', '全部'],
  ['panel', '人点的'],
  ['api', '接口调的'],
  ['danger', '危险动作'],
]

export const AUDIT_DANGER = ['delete', 'destroy', 'down', 'adopt', 'remove', 'snapshot', 'restore', 'commit', 'network']

export function clockText(iso) {
  const at = Date.parse(iso)
  if (!Number.isFinite(at)) return String(iso || '')
  const date = new Date(at)
  const pad = (value) => String(value).padStart(2, '0')
  return pad(date.getMonth() + 1) + '-' + pad(date.getDate()) + ' ' +
    pad(date.getHours()) + ':' + pad(date.getMinutes()) + ':' + pad(date.getSeconds())
}

export function auditOk(row) {
  if (!row) return true
  if (typeof row.ok === 'boolean') return row.ok
  if (row.detail && typeof row.detail.ok === 'boolean') return row.detail.ok
  const result = String(row.error || row.result || '')
  if (!result) return true
  return !/fail|error|失败/i.test(result)
}


export function bondOption(options, key) {
  const match = new RegExp('(?:^|,)' + key + '=([^,]+)').exec(String(options ?? ''))
  return match ? match[1].trim() : ''
}

/** 多行文本 <-> 数组。 */
export function linesOf(text) {
  return String(text ?? '')
    .split(/\n/)
    .map(line => line.trim())
    .filter(Boolean)
}

export function draftFromConnection(data) {
  return {
    method: data.ipv4.method || 'auto',
    addresses: (data.ipv4.addresses || []).join('\n'),
    gateway: data.ipv4.gateway || '',
    dns: (data.ipv4.dns || []).join(' '),
    dnsSearch: (data.ipv4.dnsSearch || []).join(' '),
    routes: (data.ipv4.routes || []).join('\n'),
    neverDefault: Boolean(data.ipv4.neverDefault),
    ipv6Method: data.ipv6.method || 'auto',
    ipv6Addresses: (data.ipv6.addresses || []).join('\n'),
    ipv6Gateway: data.ipv6.gateway || '',
    ipv6Dns: (data.ipv6.dns || []).join(' '),
    mtu: data.ethernet.mtu ? String(data.ethernet.mtu) : '',
    clonedMac: data.ethernet.clonedMac || '',
    autoconnect: Boolean(data.autoconnect),
    autoconnectPriority: String(data.autoconnectPriority ?? 0),
    zone: data.zone || '',
    bridgeStp: Boolean(data.bridge.stp),
    bridgePriority: data.bridge.priority ? String(data.bridge.priority) : '',
    bridgeForwardDelay: data.bridge.forwardDelay ? String(data.bridge.forwardDelay) : '',
    bondMode: bondOption(data.bond.options, 'mode') || 'active-backup',
    bondMiimon: bondOption(data.bond.options, 'miimon') || '100',
    wgPort: data.wireguard.listenPort ? String(data.wireguard.listenPort) : '',
  }
}

/** 表单值 -> 给后端的 patch。空字符串当「清空」，不是「不改」。 */
export function patchFromDraft(draft, data) {
  const patch = {
    method: draft.method,
    addresses: linesOf(draft.addresses),
    gateway: draft.gateway.trim(),
    dns: linesOf(draft.dns.replace(/,/g, ' ')).join(' ').split(/\s+/).filter(Boolean),
    dnsSearch: linesOf(draft.dnsSearch.replace(/,/g, ' ')).join(' ').split(/\s+/).filter(Boolean),
    routes: linesOf(draft.routes),
    neverDefault: Boolean(draft.neverDefault),
    autoconnect: Boolean(draft.autoconnect),
    autoconnectPriority: Number(draft.autoconnectPriority) || 0,
    zone: draft.zone.trim(),
    ipv6: {
      method: draft.ipv6Method,
      addresses: linesOf(draft.ipv6Addresses),
      gateway: draft.ipv6Gateway.trim(),
      dns: linesOf(draft.ipv6Dns.replace(/,/g, ' ')).join(' ').split(/\s+/).filter(Boolean),
    },
  }
  if (data.type !== '802-3-ethernet' || true) {
    patch.mtu = draft.mtu ? Number(draft.mtu) : 0
    patch.clonedMac = draft.clonedMac.trim()
  }
  if (data.type === 'bridge') {
    patch.bridge = {
      stp: Boolean(draft.bridgeStp),
      priority: Number(draft.bridgePriority) || 32768,
      forwardDelay: Number(draft.bridgeForwardDelay) || 15,
    }
  }
  if (data.type === 'bond') {
    patch.bond = { mode: draft.bondMode, miimon: Number(draft.bondMiimon) || 100 }
  }
  if (data.type === 'wireguard') {
    patch.wireguard = { listenPort: Number(draft.wgPort) || 0 }
  }
  return patch
}

