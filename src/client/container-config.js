import React from 'react'
import { h, jget, jpost } from './runtime.js'
import { sizeText, formatBytesShort, cpusetCount, humanBytes, cpuQuotaFromMax, ioWeightValue, isSecretKey, diffDraft, copyText, randomMac, MAC_RE, macSwapText, FILE_VIEW_LIMIT, fileParentOf, downloadBytes, downloadText } from './format.js'
import { field, fieldWide, sec } from './ui.js'
import { MountsPane, SnapshotsPane } from './lxc.js'

/* ───────────────────────── 子面板 ───────────────────────── */

export function LimitsCard({ container, node, busy }) {
  const limits = container.limits || {}
  const [memory, setMemory] = React.useState(limits.memory ? formatBytesShort(limits.memory) : '')
  const [cpus, setCpus] = React.useState(limits.cpus ? String(limits.cpus) : '')
  const [working, setWorking] = React.useState(false)
  const [error, setError] = React.useState(null)
  const [done, setDone] = React.useState(null)

  async function save() {
    setWorking(true)
    setError(null)
    setDone(null)
    try {
      await jpost('/containers/' + encodeURIComponent(node.id) + '/' + encodeURIComponent(container.name) + '/limits', {
        memory: memory.trim() || 0,
        cpus: cpus.trim() || 0,
      })
      setDone('已生效')
    } catch (e) {
      setError(e && e.message ? e.message : String(e))
    } finally {
      setWorking(false)
    }
  }

  return h('div', { 'data-cm-card': '' },
    h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, '资源限制'),
    h('div', { 'data-cm-form': '' },
      field('内存', h('input', { 'data-cm-input': '', value: memory, placeholder: '256m / 1g，留空 = 不限', onChange: e => setMemory(e.target.value) })),
      field('CPU', h('input', { 'data-cm-input': '', value: cpus, placeholder: '1.5，留空 = 不限', onChange: e => setCpus(e.target.value) }))),
    h('div', { 'data-cm-actions': '' },
      h('div', { 'data-cm-grow': '' }),
      h('button', { 'data-cm-btn': '', 'data-primary': '', disabled: working || busy, onClick: save }, working ? '保存中…' : '保存')),
    error ? h('div', { 'data-cm-warn': '', style: { marginTop: '6px' } }, error) : null,
    done ? h('div', { 'data-cm-dim': '', style: { marginTop: '6px' } }, done) : null,
    h('div', { 'data-cm-dim': '', style: { marginTop: '6px' } },
      '走 podman update，保存后会读回来核对是否真的生效 —— rootless podman 4.3.1 常常只写配置、不写 cgroup，那种情况会直接报错而不是假装成功。重启策略 / 端口 / 挂载改不了，要换就「以此配置新建」再删旧的。'))
}
export function ContainerMore({ container, node }) {
  const [open, setOpen] = React.useState(false)
  const isLxc = node && node.kind === 'lxc'
  return h('div', { 'data-cm-card': '' },
    h('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } },
      h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, '更多'),
      h('div', { 'data-cm-grow': '' }),
      h('button', { 'data-cm-btn': '', onClick: () => setOpen(!open) }, open ? '收起' : '展开原始数据')),
    open ? h(ContainerRaw, { container, isLxc }) : null,
  )
}

export function ContainerRaw({ container, isLxc }) {
  const [raw, setRaw] = React.useState(null)
  const [error, setError] = React.useState(null)
  React.useEffect(() => {
    let alive = true
    jget(`/containers/${encodeURIComponent(container.nodeId)}/${encodeURIComponent(container.name)}`)
      .then(data => { if (alive) setRaw(data) })
      .catch(e => { if (alive) setError(e.message) })
    return () => { alive = false }
  }, [container.nodeId, container.name])
  if (error) return h('div', { 'data-cm-warn': '' }, error)
  if (!raw) return h('div', { 'data-cm-dim': '' }, '读取中…')
  return h('pre', { 'data-cm-pre': '' }, JSON.stringify(raw, null, 2))
}

export function LogsPane({ container }) {
  const [text, setText] = React.useState('')
  const [error, setError] = React.useState(null)
  const [tail, setTail] = React.useState(100)
  const [loading, setLoading] = React.useState(false)
  const [follow, setFollow] = React.useState(false)
  const lastSince = React.useRef(null)
  const boxRef = React.useRef(null)

  const load = React.useCallback(async (followMode = false) => {
    setLoading(true)
    try {
      const since = followMode && lastSince.current ? '&since=' + encodeURIComponent(lastSince.current) : ''
      const data = await jget(`/containers/${encodeURIComponent(container.nodeId)}/${encodeURIComponent(container.name)}/logs?tail=${tail}${since}`)
      const next = data.text || ''
      setText(previous => {
        if (!followMode || !previous) return next || '（没有输出）'
        const merged = previous + (previous.endsWith('\n') ? '' : '\n') + next
        return merged.split('\n').slice(-5000).join('\n')
      })
      lastSince.current = new Date(Date.now() - 1000).toISOString()
      setError(null)
      if (followMode && boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [container.nodeId, container.name, tail])

  React.useEffect(() => { lastSince.current = null; load(false) }, [load])
  React.useEffect(() => {
    if (!follow) return undefined
    const timer = setInterval(() => { if (!document.hidden) load(true) }, 2000)
    return () => clearInterval(timer)
  }, [follow, load])

  return h('div', null,
    h('div', { 'data-cm-card': '' },
      h('div', { style: { display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' } },
        h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, `${container.name} 的日志`),
        h('div', { 'data-cm-grow': '' }),
        h('select', {
          'data-cm-select': '',
          value: String(tail),
          onChange: event => setTail(Number(event.target.value) || 100),
        }, ...[100, 300, 1000, 2000].map(value => h('option', { key: value, value: String(value) }, `最近 ${value} 行`))),
        h('button', { 'data-cm-btn': '', ...(follow ? { 'data-primary': '' } : {}), onClick: () => setFollow(value => !value) }, follow ? '暂停跟随' : '跟随'),
        h('button', { 'data-cm-btn': '', onClick: () => downloadText(container.name + '-log.txt', text) }, '下载'),
        h('button', { 'data-cm-btn': '', disabled: loading, onClick: () => load(false) }, loading ? '读取中…' : '刷新')),
      error ? h('div', { 'data-cm-warn': '', style: { marginTop: '8px' } }, error) : null,
      h('pre', { ref: boxRef, 'data-cm-pre': '', style: { marginTop: '8px', maxHeight: '60vh', overflow: 'auto' } }, text)),
    h('div', { 'data-cm-dim': '' }, follow ? '每 2 秒拉取增量日志；切到后台时暂停。' : '当前是快照模式；点「跟随」查看增量日志。'))
}

/**
 * 环境变量里哪些值的键名说明了「这是口令」。
 *
 * 只按键名判断，不看值 —— 值长什么样都可能有假阳性（哈希也是长串）。
 * 命中就默认打码，要看得单独点开，避免一次操作把整屏密钥摊在投影上。
 */
/* ───────────────────── Podman 容器配置 ─────────────────────
   Podman 和 LXC 的配置模型是两回事，别用同一套表单糊过去：

   - 资源限制可以 podman update 热改，立刻写进 cgroup，容器不用重启；
   - 端口 / 挂载 / 环境变量 / 重启策略 / 命令这些只在 run 那一刻定死，
     改了只能重建容器（换新 ID，容器内没挂在卷上的数据会丢）。

   所以这一页分成「立即生效」和「重建生效」两段，各自写清楚代价，
   不把两者混在一个「保存」按钮里骗人。 */
export function PodmanConfigPane({ container }) {
  const base = '/containers/' + encodeURIComponent(container.nodeId) + '/' + encodeURIComponent(container.name)
  const [detail, setDetail] = React.useState(null)
  const [loading, setLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState(null)
  const [tick, setTick] = React.useState(0)

  // 热改：写进 cgroup，立即生效
  const [hot, setHot] = React.useState({
    cpus: '', cpuShares: '', cpusetCpus: '',
    memory: '', memoryReservation: '', memorySwap: '', blkioWeight: '',
  })
  const [hotBusy, setHotBusy] = React.useState(false)
  const [hotToast, setHotToast] = React.useState(null)

  // 重建：整份参数重来一遍
  const [draft, setDraft] = React.useState(null)
  // 基线 = 打开这一页时容器的真实配置。重建按钮拿它算差了几项。
  const [baseline, setBaseline] = React.useState(null)
  // 逐条显示哪些环境变量的明文（只对敏感键名生效，见 isSecretKey）。
  const [revealedEnv, setRevealedEnv] = React.useState({})
  const [coldBusy, setColdBusy] = React.useState(false)
  const [coldToast, setColdToast] = React.useState(null)
  const [error, setError] = React.useState(null)

  React.useEffect(() => {
    let alive = true
    setLoading(true)
    setLoadError(null)
    jget(base).then(data => {
      if (!alive) return
      setDetail(data)
      const lim = data.limits || {}
      setHot({
        cpus: lim.cpus !== null && lim.cpus !== undefined ? String(lim.cpus) : '',
        cpuShares: lim.cpuShares ? String(lim.cpuShares) : '',
        cpusetCpus: lim.cpusetCpus || '',
        memory: lim.memory ? (formatBytesShort(lim.memory) || String(lim.memory)) : '',
        memoryReservation: lim.memoryReservation ? (formatBytesShort(lim.memoryReservation) || String(lim.memoryReservation)) : '',
        memorySwap: lim.memorySwap && lim.memorySwap > 0 ? (formatBytesShort(lim.memorySwap) || String(lim.memorySwap)) : '',
        blkioWeight: lim.blkioWeight ? String(lim.blkioWeight) : '',
      })
      const imm = data.immutable || {}
      const policy = (data.restartPolicy && data.restartPolicy.Name) || 'no'
      // 同一个对象既当草稿又当基线：重建按钮要知道「到底改了几项」才会亮。
      const initialDraft = {
        ports: (data.ports || []).map(p => ({
          hostIp: p.hostIp || '',
          hostPort: p.hostPort === null || p.hostPort === undefined ? '' : String(p.hostPort),
          containerPort: String(p.containerPort || ''),
          protocol: p.protocol || 'tcp',
        })),
        volumes: (data.mounts || []).map(m => ({
          source: m.source || '',
          destination: m.destination || '',
          ro: m.rw === false,
        })),
        env: Object.keys(data.env || {}).sort().map(key => ({ key, value: String((data.env || {})[key] ?? '') })),
        restart: policy,
        command: (data.command || []).join(' '),
        entrypoint: Array.isArray(data.entrypoint) ? data.entrypoint.join(' ') : (data.entrypoint ? String(data.entrypoint) : ''),
        network: data.networkMode || '',
        hostname: imm.hostname || '',
        user: imm.user || '',
        workdir: imm.workdir || '',
        privileged: Boolean(imm.privileged),
        autoRemove: Boolean(imm.autoRemove),
        pidsLimit: lim.pidsLimit ? String(lim.pidsLimit) : '',
        capAdd: (imm.capAdd || []).join(' '),
        capDrop: (imm.capDrop || []).join(' '),
        securityOpt: (imm.securityOpt || []).join(' '),
      }
      setDraft(initialDraft)
      setBaseline(initialDraft)
      setLoading(false)
    }).catch(err => {
      if (!alive) return
      setLoadError(err.message || String(err))
      setLoading(false)
    })
    return () => { alive = false }
  }, [base, tick])

  function setHotField(name, value) {
    setHot(prev => ({ ...prev, [name]: value }))
  }

  function setField(name, value) {
    setDraft(prev => prev ? ({ ...prev, [name]: value }) : prev)
  }

  async function saveHot() {
    if (!draft) return
    setHotBusy(true)
    setHotToast(null)
    setError(null)
    try {
      const payload = {}
      if (hot.cpus.trim() !== '') payload.cpus = Number(hot.cpus)
      if (hot.cpuShares.trim() !== '') payload.cpuShares = Number(hot.cpuShares)
      if (hot.cpusetCpus.trim() !== '') payload.cpusetCpus = hot.cpusetCpus.trim()
      if (hot.memory.trim() !== '') payload.memory = hot.memory.trim()
      if (hot.memoryReservation.trim() !== '') payload.memoryReservation = hot.memoryReservation.trim()
      if (hot.memorySwap.trim() !== '') payload.memorySwap = hot.memorySwap.trim()
      if (hot.blkioWeight.trim() !== '') payload.blkioWeight = Number(hot.blkioWeight)
      if (Object.keys(payload).length === 0) throw new Error('没有填任何限制项。')
      await jpost(base + '/limits', payload)
      setHotToast('已写入 cgroup，立即生效，不用重启容器')
      setTick(n => n + 1)
    } catch (err) {
      setError(err.message || String(err))
    } finally {
      setHotBusy(false)
    }
  }

  async function saveCold() {
    if (!draft) return
    // 没有改动就不发请求：重建会换新容器 ID，宁可按钮是灰的也不让它误触。
    if (diffDraft(baseline, draft).length === 0) {
      setError('没有改任何参数，不需要重建。')
      return
    }
    setColdBusy(true)
    setColdToast(null)
    setError(null)
    try {
      const env = {}
      for (const row of draft.env) {
        const key = String(row.key || '').trim()
        if (!key) continue
        env[key] = String(row.value === undefined || row.value === null ? '' : row.value)
      }
      const ports = []
      for (const one of draft.ports) {
        if (String(one.containerPort).trim() === '') continue
        ports.push({
          hostIp: String(one.hostIp || '').trim(),
          hostPort: String(one.hostPort).trim() === '' ? null : Number(one.hostPort),
          containerPort: Number(one.containerPort),
          protocol: one.protocol === 'udp' ? 'udp' : 'tcp',
        })
      }
      const volumes = []
      for (const one of draft.volumes) {
        if (!String(one.source).trim() || !String(one.destination).trim()) continue
        volumes.push({ source: String(one.source).trim(), destination: String(one.destination).trim(), ro: Boolean(one.ro) })
      }
      const splitList = text => String(text || '').trim() === '' ? [] : String(text).trim().split(/\s+/)
      const payload = {
        ports,
        volumes,
        env,
        restart: draft.restart || 'no',
        command: splitList(draft.command),
        entrypoint: splitList(draft.entrypoint),
        network: String(draft.network || '').trim(),
        hostname: String(draft.hostname || '').trim(),
        user: String(draft.user || '').trim(),
        workdir: String(draft.workdir || '').trim(),
        privileged: Boolean(draft.privileged),
        autoRemove: Boolean(draft.autoRemove),
        pidsLimit: String(draft.pidsLimit || '').trim() === '' ? null : Number(draft.pidsLimit),
        capAdd: splitList(draft.capAdd),
        capDrop: splitList(draft.capDrop),
        securityOpt: splitList(draft.securityOpt),
      }
      const result = await jpost(base + '/recreate', payload)
      if (result && result.status === 'pending') {
        setColdToast('已挂起 —— 去底部「待确认」点一下才会真正重建')
      } else {
        setColdToast('已按新参数重建，容器 ID 变了')
      }
      setTick(n => n + 1)
    } catch (err) {
      setError(err.message || String(err))
    } finally {
      setColdBusy(false)
    }
  }

  if (loading) return h('div', { 'data-cm-card': '' }, h('div', { 'data-cm-dim': '' }, '读取容器配置…'))
  if (loadError) {
    return h('div', { 'data-cm-card': '' },
      h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, '读不到配置'),
      h('div', { 'data-cm-warn': '' }, loadError),
      h('button', { 'data-cm-btn': '', onClick: () => setTick(n => n + 1) }, '重试'))
  }
  if (!draft) return null

  const limitsLive = detail && detail.limits ? detail.limits : {}
  // 改了哪几项，重建按钮与它上面的差量表都吃这一份。
  const changes = diffDraft(baseline, draft)
  const restartOptions = [
    ['no', 'no —— 不自动重启'],
    ['on-failure', 'on-failure —— 非零退出才重启'],
    ['always', 'always —— 总是重启'],
    ['unless-stopped', 'unless-stopped —— 除非手动停掉'],
  ]

  return h('div', null,
    h('div', { 'data-cm-card': '' },
      h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } },
        '运行时限制',
        h('span', { 'data-cm-dim': '', style: { marginLeft: '8px', fontWeight: '400' } }, 'podman update · 立即生效')),

      h('div', { 'data-cm-formrow': '' },
        field('CPU 核数', h('input', { 'data-cm-input': '', value: hot.cpus, placeholder: '例如 1.5，留空不改', onChange: event => setHotField('cpus', event.target.value) })),
        field('CPU 权重', h('input', { 'data-cm-input': '', value: hot.cpuShares, placeholder: '10–1000', onChange: event => setHotField('cpuShares', event.target.value) })),
        field('绑核', h('input', { 'data-cm-input': '', value: hot.cpusetCpus, placeholder: '例如 0-1 或 0,2', onChange: event => setHotField('cpusetCpus', event.target.value) }))),
      h('div', { 'data-cm-formrow': '' },
        field('内存上限', h('input', { 'data-cm-input': '', value: hot.memory, placeholder: '例如 512m / 1g', onChange: event => setHotField('memory', event.target.value) })),
        field('内存软限', h('input', { 'data-cm-input': '', value: hot.memoryReservation, placeholder: '超过先回收', onChange: event => setHotField('memoryReservation', event.target.value) })),
        field('内存 + swap', h('input', { 'data-cm-input': '', value: hot.memorySwap, placeholder: '总上限，-1 = 不限', onChange: event => setHotField('memorySwap', event.target.value) }))),
      h('div', { 'data-cm-formrow': '' },
        field('块设备权重', h('input', { 'data-cm-input': '', value: hot.blkioWeight, placeholder: '10–1000', onChange: event => setHotField('blkioWeight', event.target.value) })),
        h('div', { 'data-cm-grow': '' }),
        h('button', { 'data-cm-btn': '', 'data-primary': '', disabled: hotBusy, onClick: saveHot }, hotBusy ? '写入中…' : '应用限制')),
      hotToast ? h('div', { 'data-cm-hintbox': '' }, hotToast) : null,
      h('div', { 'data-cm-dim': '', style: { marginTop: 'var(--cm-s3)' } },
        '写进去就生效，容器不用重启。注意 podman inspect 里的 HostConfig 不会跟着变，',
        h('span', null, '那是 podman 4.3.1 的老毛病——要看真实上限得读容器内的 cgroup，别拿 inspect 当没生效的证据。')),

      h('div', { 'data-cm-line': '' }),
      h('div', { 'data-cm-kv': '' },
        h('span', { 'data-cm-dim': '' }, '建容器时的限制'),
        h('span', { 'data-cm-mono': '' },
          'mem=' + (limitsLive.memory ? formatBytesShort(limitsLive.memory) : '不限') +
          ' · pids=' + (limitsLive.pidsLimit ? limitsLive.pidsLimit : '不限')))),

    h('div', { 'data-cm-card': '', style: { marginTop: 'var(--cm-s4)' } },
      h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } },
        '容器参数',
        h('span', { 'data-cm-dim': '', style: { marginLeft: '8px', fontWeight: '400' } }, 'podman run · 需重建生效')),
      h('div', { 'data-cm-warn': '', style: { marginBottom: 'var(--cm-s3)' } },
        '这些参数在 podman run 那一刻就定死了，改只能重建容器：会换一个新的容器 ID，',
        '容器里没挂在卷上的数据会丢。面板的做法是「先建新的、起来之后换名字、再删旧的」，',
        '任一步失败都会把旧容器放回去，不会先删后建。'),

      h('div', { 'data-cm-sec': '' }, '端口映射'),
      ...draft.ports.map((one, index) => h('div', { key: 'port' + index, 'data-cm-formrow': '' },
        field('宿主端口', h('input', { 'data-cm-input': '', value: one.hostPort, placeholder: '留空 = 随机', onChange: event => {
          const next = draft.ports.slice(); next[index] = { ...next[index], hostPort: event.target.value }; setField('ports', next)
        } })),
        field('容器端口', h('input', { 'data-cm-input': '', value: one.containerPort, onChange: event => {
          const next = draft.ports.slice(); next[index] = { ...next[index], containerPort: event.target.value }; setField('ports', next)
        } })),
        field('协议', h('select', { 'data-cm-input': '', value: one.protocol, onChange: event => {
          const next = draft.ports.slice(); next[index] = { ...next[index], protocol: event.target.value }; setField('ports', next)
        } }, h('option', { value: 'tcp' }, 'tcp'), h('option', { value: 'udp' }, 'udp'))),
        h('button', { 'data-cm-btn': '', onClick: () => setField('ports', draft.ports.filter((_, i) => i !== index)) }, '删除'))),
      h('button', { 'data-cm-btn': '', onClick: () => setField('ports', draft.ports.concat([{ hostIp: '', hostPort: '', containerPort: '', protocol: 'tcp' }])) }, '＋ 加一条端口'),

      h('div', { 'data-cm-sec': '' }, '挂载'),
      ...draft.volumes.map((one, index) => h('div', { key: 'vol' + index, 'data-cm-formrow': '' },
        field('宿主路径', h('input', { 'data-cm-input': '', value: one.source, onChange: event => {
          const next = draft.volumes.slice(); next[index] = { ...next[index], source: event.target.value }; setField('volumes', next)
        } })),
        field('容器路径', h('input', { 'data-cm-input': '', value: one.destination, onChange: event => {
          const next = draft.volumes.slice(); next[index] = { ...next[index], destination: event.target.value }; setField('volumes', next)
        } })),
        h('label', { 'data-cm-check': '' },
          h('input', { type: 'checkbox', checked: Boolean(one.ro), onChange: event => {
            const next = draft.volumes.slice(); next[index] = { ...next[index], ro: event.target.checked }; setField('volumes', next)
          } }),
          '只读'),
        h('button', { 'data-cm-btn': '', onClick: () => setField('volumes', draft.volumes.filter((_, i) => i !== index)) }, '删除'))),
      h('button', { 'data-cm-btn': '', onClick: () => setField('volumes', draft.volumes.concat([{ source: '', destination: '', ro: false }])) }, '＋ 加一条挂载'),

      // 只给「全部隐藏」这一个方向：一键把已经点开的又盖回去是安全的，
      // 反过来的「全部显示」不给 —— 一次点击把整屏密钥摊在投影上，代价太大。
      h('div', { 'data-cm-sec': '', style: { display: 'flex', alignItems: 'center', gap: 'var(--cm-s3)' } },
        '环境变量',
        Object.keys(revealedEnv).some(k => revealedEnv[k])
          ? h('button', { 'data-cm-btn': '', onClick: () => setRevealedEnv({}) }, '全部隐藏')
          : null),
      h('div', { 'data-cm-dim': '', style: { marginBottom: 'var(--cm-s2)' } },
        '键名里带 SECRET / KEY / PASS / TOKEN / PWD / AUTH / CREDENTIAL 的默认打码；',
        'TOKEN_EXPIRY / AUTH_MODE 这类明显不是口令的键不打码。要看哪条单独点「显示」。'),
      ...draft.env.map((one, index) => {
        const secret = isSecretKey(one.key)
        const plain = !secret || Boolean(revealedEnv[index])
        return h('div', { key: 'env' + index, 'data-cm-formrow': '' },
          field('键', h('input', { 'data-cm-input': '', value: one.key, onChange: event => {
            const next = draft.env.slice(); next[index] = { ...next[index], key: event.target.value }; setField('env', next)
          } })),
          field('值', h('input', {
            'data-cm-input': '',
            type: plain ? 'text' : 'password',
            value: one.value,
            onChange: event => {
              const next = draft.env.slice(); next[index] = { ...next[index], value: event.target.value }; setField('env', next)
            },
          })),
          secret
            ? h('button', { 'data-cm-btn': '', onClick: () => setRevealedEnv(prev => ({ ...prev, [index]: !prev[index] })) },
              revealedEnv[index] ? '隐藏' : '显示')
            : null,
          h('button', { 'data-cm-btn': '', title: '复制这个值', onClick: () => copyText(one.value) }, '复制'),
          h('button', { 'data-cm-btn': '', onClick: () => {
            setRevealedEnv({})
            setField('env', draft.env.filter((_, i) => i !== index))
          } }, '删除'))
      }),
      h('button', { 'data-cm-btn': '', onClick: () => setField('env', draft.env.concat([{ key: '', value: '' }])) }, '＋ 加一条环境变量'),

      h('div', { 'data-cm-sec': '' }, '启动与身份'),
      h('div', { 'data-cm-formrow': '' },
        field('重启策略', h('select', { 'data-cm-input': '', value: draft.restart, onChange: event => setField('restart', event.target.value) },
          ...restartOptions.map(pair => h('option', { key: pair[0], value: pair[0] }, pair[1])))),
        field('网络模式', h('input', { 'data-cm-input': '', value: draft.network, placeholder: '例如 host / bridge / 网络名', onChange: event => setField('network', event.target.value) })),
        field('主机名', h('input', { 'data-cm-input': '', value: draft.hostname, onChange: event => setField('hostname', event.target.value) }))),
      h('div', { 'data-cm-formrow': '' },
        field('运行用户', h('input', { 'data-cm-input': '', value: draft.user, placeholder: '例如 1000:1000', onChange: event => setField('user', event.target.value) })),
        field('工作目录', h('input', { 'data-cm-input': '', value: draft.workdir, placeholder: '例如 /app', onChange: event => setField('workdir', event.target.value) })),
        field('PID 上限', h('input', { 'data-cm-input': '', value: draft.pidsLimit, placeholder: '只能建时设', onChange: event => setField('pidsLimit', event.target.value) }))),

      field('启动命令（空格分隔，留空 = 用镜像的）', h('input', { 'data-cm-input': '', value: draft.command, onChange: event => setField('command', event.target.value) })),
      field('entrypoint（空格分隔，留空 = 用镜像的）', h('input', { 'data-cm-input': '', value: draft.entrypoint, onChange: event => setField('entrypoint', event.target.value) })),

      h('div', { 'data-cm-sec': '' }, '权限'),
      h('div', { 'data-cm-formrow': '' },
        field('新增 capabilities（空格分隔）', h('input', { 'data-cm-input': '', value: draft.capAdd, placeholder: '例如 NET_ADMIN', onChange: event => setField('capAdd', event.target.value) })),
        field('丢弃 capabilities（空格分隔）', h('input', { 'data-cm-input': '', value: draft.capDrop, placeholder: '例如 SYS_ADMIN', onChange: event => setField('capDrop', event.target.value) }))),
      field('安全选项（空格分隔）', h('input', { 'data-cm-input': '', value: draft.securityOpt, placeholder: '例如 no-new-privileges', onChange: event => setField('securityOpt', event.target.value) })),
      h('label', { 'data-cm-check': '' },
        h('input', { type: 'checkbox', checked: Boolean(draft.privileged), onChange: event => setField('privileged', event.target.checked) }),
        '特权模式（--privileged，容器内等于宿主 root）'),
      h('label', { 'data-cm-check': '' },
        h('input', { type: 'checkbox', checked: Boolean(draft.autoRemove), onChange: event => setField('autoRemove', event.target.checked) }),
        '退出后自动删除容器（--rm）'),

      // 差量表：重建是不可逆的（换新 ID），点之前必须看清改了哪几项。
      changes.length > 0
        ? h('div', { 'data-cm-diff': '' },
          h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, '即将变更 ' + changes.length + ' 项'),
          ...changes.map(item => h('div', { key: item.key, 'data-cm-portrow': '' },
            h('span', { 'data-cm-portpill': '', 'data-muted': '' }, item.label),
            h('span', { 'data-cm-portarrow': '' }, '原 ' + item.before),
            h('span', { 'data-cm-portarrow': '' }, '→'),
            h('span', { 'data-cm-portpill': '' }, item.after))))
        : h('div', { 'data-cm-dim': '', style: { marginTop: 'var(--cm-s3)' } },
          '当前没有改动。动哪一项，下面的按钮才会亮。'),
      h('div', { 'data-cm-actions': '' },
        h('button', {
          'data-cm-btn': '',
          'data-primary': '',
          disabled: coldBusy || changes.length === 0,
          onClick: saveCold,
        }, coldBusy ? '提交中…' : (changes.length === 0 ? '无参数变更' : '审查变更并重建（' + changes.length + ' 项）'))),
      coldToast ? h('div', { 'data-cm-hintbox': '' }, coldToast) : null,
      error ? h('div', { 'data-cm-warn': '' }, error) : null),

    h('div', { 'data-cm-card': '', style: { marginTop: 'var(--cm-s4)' } },
      h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, '只读信息'),
      h('div', { 'data-cm-kv': '' },
        h('span', { 'data-cm-dim': '' }, '镜像'), h('span', { 'data-cm-mono': '' }, detail && detail.image ? detail.image : '—'),
        h('span', { 'data-cm-dim': '' }, '容器 ID'), h('span', { 'data-cm-mono': '' }, detail && detail.shortId ? detail.shortId : '—'),
        h('span', { 'data-cm-dim': '' }, '状态'), h('span', { 'data-cm-mono': '' }, detail && detail.state ? detail.state : '—'),
        h('span', { 'data-cm-dim': '' }, 'PID'), h('span', { 'data-cm-mono': '' }, detail && detail.pid ? String(detail.pid) : '—'))))
}

  /**
   * LXC 容器配置页的外壳。
   *
   * 网卡、挂载、快照都是「这个容器的配置」，只是量级差很多（网卡天天改、快照一年两次）。
   * 所以它们收进同一页的分段控件里，不再各占一个一级 tab —— 低频操作不该待在最显眼的一行。
   * 这里只是外壳，里面三个面板原样复用，内部逻辑一行没动。
   */
export function LxcConfigShell({ container, bridges, onToast }) {
    const [seg, setSeg] = React.useState('nic')
    const ref = { nodeId: container.nodeId, name: container.name }
    const segs = [
      ['nic', '网卡与资源'],
      ['mount', '挂载点'],
      ['snap', '快照'],
    ]
    return h('div', null,
      h('div', { 'data-cm-seg': '' },
        ...segs.map(([id, label]) => h('button', {
          key: id,
          'data-cm-segitem': '',
          'data-active': seg === id ? '' : undefined,
          onClick: () => setSeg(id),
        }, label))),
      seg === 'nic'
        ? h(ConfigPane, { container, bridges })
        : seg === 'mount'
          ? h(MountsPane, { container: ref, onToast })
          : h(SnapshotsPane, { container: ref, onToast }))
  }
export function ConfigPane({ container, bridges }) {
  const [nicText, setNicText] = React.useState('')
  // 网卡表单（对 nics[0] 建模）。多于一块、或字段认不出的，自动走「原始 JSON」。
  const [nicLink, setNicLink] = React.useState('lxcbr0')
  const [nicIpMode, setNicIpMode] = React.useState('dhcp')
  const [nicIp, setNicIp] = React.useState('')
  const [nicGw, setNicGw] = React.useState('')
  const [nic6Mode, setNic6Mode] = React.useState('off')
  const [nic6Ip, setNic6Ip] = React.useState('')
  const [nic6Gw, setNic6Gw] = React.useState('')
  const [nicRawMode, setNicRawMode] = React.useState(false)
  const [nicMac, setNicMac] = React.useState('')
  // 从 config 读回来的 MAC 视为「人定的」，撞了要拦住；点「随机」抽出来的才算可自动避让。
  const [nicMacAuto, setNicMacAuto] = React.useState(false)
  const [nicHadMac, setNicHadMac] = React.useState(false)
  const [error, setError] = React.useState(null)
  const [busy, setBusy] = React.useState(false)
  const [toast, setToast] = React.useState(null)
  const bridgeList = Array.isArray(bridges) ? bridges : []
  const [autostartOn, setAutostartOn] = React.useState(false)
  const [memoryText, setMemoryText] = React.useState('')
  const [settingsBusy, setSettingsBusy] = React.useState(false)
  const [settingsToast, setSettingsToast] = React.useState(null)
  const [coresText, setCoresText] = React.useState('')
  const [swapText, setSwapText] = React.useState('')
  const [liveInfo, setLiveInfo] = React.useState(null)
  const [resourceBusy, setResourceBusy] = React.useState(false)
  const [resourceToast, setResourceToast] = React.useState(null)
  // 基本 / 安全
  const [hostnameText, setHostnameText] = React.useState('')
  const [startOrderText, setStartOrderText] = React.useState('')
  const [startDelayText, setStartDelayText] = React.useState('')
  const [initCmdText, setInitCmdText] = React.useState('')
  const [capDropText, setCapDropText] = React.useState('')
  // 资源扩展
  const [cpuQuotaText, setCpuQuotaText] = React.useState('')
  const [cpuWeightText, setCpuWeightText] = React.useState('')
  const [memoryHighText, setMemoryHighText] = React.useState('')
  const [oomGroupOn, setOomGroupOn] = React.useState(false)
  const [pidsText, setPidsText] = React.useState('')
  const [ioWeightText, setIoWeightText] = React.useState('')
  const isLxc = container.runtime === 'lxc'
  const base = `/containers/${encodeURIComponent(container.nodeId)}/${encodeURIComponent(container.name)}`

  // 详情里 cgroup 的实时值优先（那才是真在生效的）；读不到才退回 config 里的设置。
  function applyResourceState(data) {
    if (!data) return
    const live = data.resources || {}
    const settings = data.settings || {}
    setAutostartOn(settings.autostart === true || data.autostart === true)
    const memLimit = live.memoryMax && live.memoryMax !== 'max' ? live.memoryMax : (settings.memoryMax || '')
    setMemoryText(memLimit ? (formatBytesShort(memLimit) || String(memLimit)) : '')
    const swapLimit = live.swapMax && live.swapMax !== 'max' ? live.swapMax : (settings.swapMax || '')
    setSwapText(swapLimit ? (formatBytesShort(swapLimit) || String(swapLimit)) : '')
    setCoresText(cpusetCount(live.cpusetCpus || settings.cores || ''))
    // 基本
    setHostnameText(settings.hostname || '')
    setStartOrderText(settings.startOrder || '')
    setStartDelayText(settings.startDelay || '')
    setInitCmdText(settings.initCmd || '')
    setCapDropText(settings.capDrop || '')
    // CPU 配额：cgroup 里的 cpu.max 才是真在生效的，回退到 config
    setCpuQuotaText(cpuQuotaFromMax(live.cpuMax || settings.cpuMax || ''))
    const weight = live.cpuWeight || settings.cpuWeight || ''
    setCpuWeightText(weight && weight !== '100' ? weight : '')
    // 内存软限与 OOM 组
    const high = live.memoryHigh && live.memoryHigh !== 'max' ? live.memoryHigh : (settings.memoryHigh || '')
    setMemoryHighText(high ? (formatBytesShort(high) || String(high)) : '')
    setOomGroupOn((live.oomGroup || settings.oomGroup || '') === '1' || settings.oomGroup === true)
    const pids = live.pidsMax && live.pidsMax !== 'max' ? live.pidsMax : (settings.pidsMax || '')
    setPidsText(pids || '')
    setIoWeightText(ioWeightValue(live.ioWeight || settings.ioWeight || ''))
    setLiveInfo({
      cpuset: live.cpusetCpus || '',
      effective: live.cpusetEffective || '',
      cpuMax: live.cpuMax || '',
      cpuWeight: live.cpuWeight || '',
      memoryMax: live.memoryMax || '',
      memoryCurrent: live.memoryCurrent || '',
      memoryHigh: live.memoryHigh || '',
      memoryPeak: live.memoryPeak || '',
      oomGroup: live.oomGroup || '',
      swapMax: live.swapMax || '',
      swapCurrent: live.swapCurrent || '',
      pidsMax: live.pidsMax || '',
      pidsCurrent: live.pidsCurrent || '',
      ioWeight: live.ioWeight || '',
    })
  }

  React.useEffect(() => {
    if (!isLxc) return
    let alive = true
    jget(base + '/network')
      .then(data => {
        if (!alive) return
        const nics = Array.isArray(data.nics) ? data.nics : []
        setNicText(JSON.stringify(nics, null, 2))
        const nic = nics[0]
        if (nic) {
          applyNicToForm(nic)
        }
        // 表单能表达：网桥、MAC、IPv4、IPv6。剩下这些才交给原始 JSON。
        // 注意别把 hwaddr 算进来 —— 它已经有自己的输入框了，算进来会让老容器一打开就进原始模式，
        // 而原始模式保存用的是 JSON 快照，表单改动会被静默丢掉。
        const exotic = nics.length > 1 || nics.some(item => item && (item.type === 'macvlan' || item.mtu != null))
        if (exotic) setNicRawMode(true)
      })
      .catch(e => { if (alive) setError(e.message) })
    jget(base)
      .then(data => {
        if (!alive || !data) return
        applyResourceState(data)
      })
      .catch(() => { /* 读不到启动项不影响网卡编辑 */ })
    return () => { alive = false }
  }, [container.nodeId, container.name, isLxc])

  if (!isLxc) {
    return h('div', { 'data-cm-card': '' },
      h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, 'Podman 容器配置'),
      h('div', { 'data-cm-dim': '' }, 'Podman 的容器配置用「概览 → 展开原始数据」看。要改端口/网络归属，目前只能重建容器（第一版不提供一键重建）。'))
  }

  /** nic → 表单。从接口读回来、或从原始 JSON 切回表单时都用它。 */
  function applyNicToForm(nic) {
    if (!nic) return
    setNicLink(nic.link || 'lxcbr0')
    setNicMac(nic.hwaddr || '')
    setNicMacAuto(false)
    setNicHadMac(Boolean(nic.hwaddr))
    if (nic.ipv4 && nic.ipv4.address) {
      setNicIpMode('static')
      setNicIp(nic.ipv4.address)
      setNicGw(nic.ipv4.gateway || '')
    } else {
      setNicIpMode('dhcp')
      setNicIp('')
      setNicGw('')
    }
    if (nic.ipv6 && nic.ipv6.address) {
      setNic6Mode('static')
      setNic6Ip(nic.ipv6.address)
      setNic6Gw(nic.ipv6.gateway || '')
    } else {
      setNic6Mode('off')
      setNic6Ip('')
      setNic6Gw('')
    }
  }

  /** 表单 → nic 数组。helper 会自己补 flags 与空的 ipv4/ipv6。 */
  function nicsFromForm() {
    const nic = { type: 'veth', link: nicLink }
    // 空着就不写 —— 保持这台的原本行为，不突然改它的 MAC。
    if (nicMac.trim()) {
      nic.hwaddr = nicMac.trim()
      if (nicMacAuto) nic.hwaddrAuto = true
    }
    if (nicIpMode === 'static') {
      nic.ipv4 = { address: nicIp.trim() }
      if (nicGw.trim()) nic.ipv4.gateway = nicGw.trim()
    }
    if (nic6Mode === 'static') {
      nic.ipv6 = { address: nic6Ip.trim() }
      if (nic6Gw.trim()) nic.ipv6.gateway = nic6Gw.trim()
    }
    return [nic]
  }

  async function save() {
    let nics
    if (nicRawMode) {
      try {
        nics = JSON.parse(nicText)
      } catch {
        setToast({ bad: true, text: 'JSON 解析失败。' })
        return
      }
    } else {
      if (nicIpMode === 'static' && !nicIp.trim()) {
        setToast({ bad: true, text: '静态 IPv4 要给地址（带前缀，例如 10.0.3.230/24）。' })
        return
      }
      if (nic6Mode === 'static' && !nic6Ip.trim()) {
        setToast({ bad: true, text: '静态 IPv6 要给地址（带前缀，例如 2408:8207::5/64）。' })
        return
      }
      if (nicMac.trim() && !MAC_RE.test(nicMac.trim())) {
        setToast({ bad: true, text: 'MAC 格式不对：要 6 组两位十六进制，例如 00:16:3e:8a:1c:44。' })
        return
      }
      nics = nicsFromForm()
    }
    if (!Array.isArray(nics) || nics.length === 0) {
      setToast({ bad: true, text: '至少要有一块网卡。' })
      return
    }
    setBusy(true)
    try {
      const result = await jpost(`/containers/${encodeURIComponent(container.nodeId)}/${encodeURIComponent(container.name)}/network`, { nics, restart: true })
      setToast(result && result.status === 'pending'
        ? '已挂起，去下面「待确认」点确认；确认后会重启容器。'
        : '已保存。' + macSwapText(result && result.swaps))
    } catch (e) {
      setToast({ bad: true, text: e.message })
    } finally {
      setBusy(false)
    }
  }

  // 返回值里 helper 会说清楚哪些立即生效、哪些要重启，别自己编。
  function describeSave(result, liveText) {
    const parts = [liveText]
    if (result && result.hostnameLive === false) {
      parts.push('运行中的主机名没改成功（容器里可能没有 hostname 命令），重启后按 config 生效')
    }
    const need = Array.isArray(result && result.restartRequired) ? result.restartRequired : []
    if (need.length > 0) parts.push(need.join(' / ') + ' 要重启容器才生效')
    return parts.join('；')
  }

  // 基本与安全：写进 config，主机名会顺手在跑着的容器里也改掉。
  async function saveBasics() {
    setSettingsBusy(true)
    setSettingsToast(null)
    try {
      const result = await jpost(base + '/resources', {
        hostname: hostnameText.trim(),
        autostart: autostartOn,
        startOrder: startOrderText.trim(),
        startDelay: startDelayText.trim(),
        initCmd: initCmdText.trim(),
        capDrop: capDropText.trim(),
      })
      setSettingsToast({ text: describeSave(result, result && result.live ? '已保存并生效' : '已写进 config') })
      const fresh = await jget(base).catch(() => null)
      if (fresh) applyResourceState(fresh)
    } catch (e) {
      setSettingsToast({ bad: true, text: e && e.message ? e.message : String(e) })
    } finally {
      setSettingsBusy(false)
    }
  }

  // 资源走同一个接口：不挂起、直接写 cgroup，容器在跑就当场生效。
  async function saveResources() {
    setResourceBusy(true)
    setResourceToast(null)
    try {
      const result = await jpost(base + '/resources', {
        cores: coresText.trim(),
        cpuQuota: cpuQuotaText.trim(),
        cpuWeight: cpuWeightText.trim(),
        memory: memoryText.trim(),
        memoryHigh: memoryHighText.trim(),
        swap: swapText.trim(),
        oomGroup: oomGroupOn,
        pids: pidsText.trim(),
        ioWeight: ioWeightText.trim(),
      })
      setResourceToast({
        text: describeSave(result, result && result.live
          ? '已立即生效：cgroup 改了，config 也写好了（下次开机还是这个值）'
          : '已写进 config。容器没在运行，下次启动生效'),
      })
      const fresh = await jget(base).catch(() => null)
      if (fresh) applyResourceState(fresh)
    } catch (e) {
      setResourceToast({ bad: true, text: e && e.message ? e.message : String(e) })
    } finally {
      setResourceBusy(false)
    }
  }

  const linkChoices = bridgeList.length > 0
    ? bridgeList
    : [{ name: 'lxcbr0' }]

  /**
   * 在表单与原始 JSON 之间切换，两个方向都要把值带过去 ——
   * 否则切过去看到的是加载时的旧快照，改完再保存等于什么都没改。
   */
  function toggleRawMode() {
    if (!nicRawMode) {
      // 表单 → JSON：用当前表单值生成，不是那份加载时的 nicText
      setNicText(JSON.stringify(nicsFromForm(), null, 2))
      setNicRawMode(true)
      return
    }
    let parsed
    try {
      parsed = JSON.parse(nicText)
    } catch (e) {
      setToast({ bad: true, text: 'JSON 解析失败，先改好再收起来：' + (e && e.message ? e.message : e) })
      return
    }
    const first = Array.isArray(parsed) ? parsed[0] : null
    if (!first || typeof first !== 'object') {
      setToast({ bad: true, text: 'JSON 得是一个非空数组，第一项是网卡对象。' })
      return
    }
    const mac = String(first.hwaddr || '').trim()
    if (mac && !MAC_RE.test(mac)) {
      setToast({ bad: true, text: 'JSON 里的 hwaddr 格式不对：' + mac })
      return
    }
    applyNicToForm(first)
    setNicRawMode(false)
  }

  // 原始模式下整块表单置灰：两种模式只有一个生效，界面上就别让人以为改了这个也算。
  const nicForm = h('fieldset', {
    'data-cm-form': '',
    disabled: nicRawMode,
    style: { border: 'none', margin: 0, padding: 0, minWidth: 0, opacity: nicRawMode ? 0.45 : 1 },
  },
    sec('网络'),
    field('网桥', h('select', { 'data-cm-select': '', value: nicLink, onChange: e => setNicLink(e.target.value) },
      ...linkChoices.map(item => h('option', { key: item.name, value: item.name }, item.name + (item.address ? '（' + item.address + '）' : ''))))),
    field('MAC 地址', h('div', { style: { display: 'flex', gap: '6px', alignItems: 'center' } },
      h('input', {
        'data-cm-input': '',
        value: nicMac,
        placeholder: '00:16:3e:8a:1c:44',
        spellCheck: false,
        style: { flex: '1', minWidth: '0', fontFamily: 'var(--cm-mono)', ...(nicMac.trim() && !MAC_RE.test(nicMac.trim()) ? { borderColor: 'var(--cm-danger)' } : {}) },
        onChange: e => { setNicMac(e.target.value); setNicMacAuto(false) },
      }),
      h('button', {
        'data-cm-btn': '',
        type: 'button',
        onClick: () => { setNicMac(randomMac()); setNicMacAuto(true) },
      }, '随机'))),
    !nicHadMac && !nicMac.trim()
      ? fieldWide('', h('div', { 'data-cm-dim': '', style: { fontSize: 'var(--cm-f-xs)' } },
        '这台建的时候没写 hwaddr，MAC 由内核随机生成 —— 容器每重启一次就可能变。填上并保存就固定了。'))
      : null,
    field('IPv4', h('select', { 'data-cm-select': '', value: nicIpMode, onChange: e => setNicIpMode(e.target.value) },
      h('option', { value: 'dhcp' }, 'DHCP'),
      h('option', { value: 'static' }, '静态'))),
    nicIpMode === 'static'
      ? field('IPv4 地址', h('input', { 'data-cm-input': '', value: nicIp, placeholder: '10.0.3.230/24', onChange: e => setNicIp(e.target.value) }))
      : null,
    nicIpMode === 'static'
      ? field('IPv4 网关', h('input', { 'data-cm-input': '', value: nicGw, placeholder: '10.0.3.1，可留空', onChange: e => setNicGw(e.target.value) }))
      : null,
    field('IPv6', h('select', { 'data-cm-select': '', value: nic6Mode, onChange: e => setNic6Mode(e.target.value) },
      h('option', { value: 'off' }, '关闭'),
      h('option', { value: 'dhcp' }, 'DHCPv6'),
      h('option', { value: 'static' }, '静态'))),
    nic6Mode === 'dhcp'
      ? fieldWide('', h('div', { 'data-cm-dim': '', style: { fontSize: 'var(--cm-f-xs)' } },
        'DHCPv6 靠容器里的客户端与宿主的 RA / DHCPv6 服务拿地址，插件不写死配置。'))
      : null,
    nic6Mode === 'static'
      ? field('IPv6 地址', h('input', { 'data-cm-input': '', value: nic6Ip, placeholder: '2408:8207::5/64', onChange: e => setNic6Ip(e.target.value) }))
      : null,
    nic6Mode === 'static'
      ? field('IPv6 网关', h('input', { 'data-cm-input': '', value: nic6Gw, placeholder: 'fe80::1，可留空', onChange: e => setNic6Gw(e.target.value) }))
      : null,
    sec('高级'),
    fieldWide('', h('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } },
      h('button', { 'data-cm-btn': '', type: 'button', onClick: toggleRawMode },
        nicRawMode ? '收起原始 JSON' : '直接编辑原始 JSON'),
      h('span', { 'data-cm-dim': '', style: { fontSize: 'var(--cm-f-xs)' } },
        nicRawMode
          ? '当前以原始 JSON 为准，上面的字段不参与保存。'
          : '多网卡、macvlan、mtu 这些只能在这里改；切换时会把表单里的值带过去。'))),
    nicRawMode
      ? fieldWide('网卡数组（JSON）', h('textarea', {
        'data-cm-input': '',
        style: { width: '100%', minHeight: '180px', fontFamily: 'var(--cm-mono)', fontSize: 'var(--cm-f-sm)', whiteSpace: 'pre' },
        value: nicText,
        onChange: event => setNicText(event.target.value),
      }))
      : null)

  return h('div', null,
    h('div', { 'data-cm-card': '' },
    h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, '网络与地址'),
    h('div', { 'data-cm-dim': '', style: { marginBottom: '8px' } },
      '保存后先挂起，确认时写进 /var/lib/lxc/<名字>/config（自动备份）并重启容器生效。'),
    error ? h('div', { 'data-cm-warn': '' }, error) : null,
    nicForm,
    h('div', { 'data-cm-actions': '' },
      h('button', { 'data-cm-btn': '', 'data-primary': '', disabled: busy, onClick: save }, busy ? '保存中…' : '保存（会挂起）')),
    toast ? h('div', { 'data-cm-toast': '', ...(toast.bad ? { 'data-bad': '' } : {}) }, toast.text) : null,
  ),
    h('div', { 'data-cm-card': '' },
      h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, '基本与安全'),
      h('div', { 'data-cm-dim': '', style: { marginBottom: '8px' } },
        '写进 /var/lib/lxc/<名字>/config（写前自动备份）。主机名会顺手在运行中的容器里也改掉；',
        'capabilities、init 命令、启动顺序是启动那一刻才读的，改完要重启容器。'),
      h('div', { 'data-cm-form': '' },
        field('主机名', h('input', {
          'data-cm-input': '',
          value: hostnameText,
          placeholder: '留空 = 用容器名',
          onChange: e => setHostnameText(e.target.value),
        })),
        field('开机自启', h('select', { 'data-cm-select': '', value: autostartOn ? '1' : '0', onChange: e => setAutostartOn(e.target.value === '1') },
          h('option', { value: '0' }, '不开'),
          h('option', { value: '1' }, '开'))),
        field('启动顺序', h('input', {
          'data-cm-input': '',
          type: 'number',
          min: '0',
          value: startOrderText,
          placeholder: '越大越后启动，留空 = 默认',
          onChange: e => setStartOrderText(e.target.value),
        })),
        field('启动延迟（秒）', h('input', {
          'data-cm-input': '',
          type: 'number',
          min: '0',
          value: startDelayText,
          placeholder: '等几秒再起，留空 = 0',
          onChange: e => setStartDelayText(e.target.value),
        }))),
      h('div', { 'data-cm-form': '', style: { marginTop: '8px' } },
        fieldWide('init 命令', h('input', {
          'data-cm-input': '',
          value: initCmdText,
          placeholder: '留空 = 发行版默认 init（例如 /sbin/init；填 /bin/sh 就是直接进 shell）',
          onChange: e => setInitCmdText(e.target.value),
        })),
        fieldWide('丢弃的 capabilities', h('input', {
          'data-cm-input': '',
          value: capDropText,
          placeholder: '空格分隔，例如 sys_module mac_admin mac_override；留空 = 不丢弃',
          onChange: e => setCapDropText(e.target.value),
        }))),
      h('div', { 'data-cm-actions': '' },
        h('div', { 'data-cm-grow': '' }),
        h('button', { 'data-cm-btn': '', 'data-primary': '', disabled: settingsBusy, onClick: saveBasics }, settingsBusy ? '提交中…' : '保存')),
      settingsToast
        ? h('div', { ...(settingsToast.bad ? { 'data-cm-warn': '' } : { 'data-cm-dim': '' }), style: { marginTop: '6px' } }, settingsToast.text)
        : null),
    h('div', { 'data-cm-card': '' },
      h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, '资源（CPU / 内存 / 进程 / IO）'),
      h('div', { 'data-cm-dim': '', style: { marginBottom: '8px' } },
        '点「立即生效」就写进 cgroup，容器在跑也不用重启；同一份值会写回 config，下次开机照旧。留空 = 不限（权重留空 = 内核默认 100）。'),
      h('div', { 'data-cm-form': '' },
        field('CPU 绑核', h('input', {
          'data-cm-input': '',
          type: 'number',
          min: '1',
          value: coresText,
          placeholder: '核心数，例如 4，留空 = 不绑核',
          onChange: e => setCoresText(e.target.value),
        })),
        field('CPU 配额（核）', h('input', {
          'data-cm-input': '',
          type: 'number',
          min: '0',
          step: '0.1',
          value: cpuQuotaText,
          placeholder: '1.5 = 一个半核，留空 = 不限',
          onChange: e => setCpuQuotaText(e.target.value),
        })),
        field('CPU 权重', h('input', {
          'data-cm-input': '',
          type: 'number',
          min: '1',
          max: '10000',
          value: cpuWeightText,
          placeholder: '1..10000，默认 100',
          onChange: e => setCpuWeightText(e.target.value),
        })),
        field('内存上限', h('input', { 'data-cm-input': '', value: memoryText, placeholder: '512m，留空 = 不限', onChange: e => setMemoryText(e.target.value) })),
        field('内存软限', h('input', { 'data-cm-input': '', value: memoryHighText, placeholder: '超过先回收、不直接 OOM，留空 = 不限', onChange: e => setMemoryHighText(e.target.value) })),
        field('swap 上限', h('input', { 'data-cm-input': '', value: swapText, placeholder: '512m，留空 = 不限', onChange: e => setSwapText(e.target.value) })),
        field('PID 上限', h('input', { 'data-cm-input': '', value: pidsText, placeholder: '例如 512，留空 = 不限', onChange: e => setPidsText(e.target.value) })),
        field('IO 权重', h('input', {
          'data-cm-input': '',
          type: 'number',
          min: '1',
          max: '10000',
          value: ioWeightText,
          placeholder: '1..10000，默认 100',
          onChange: e => setIoWeightText(e.target.value),
        }))),
      h('div', { 'data-cm-form': '', style: { marginTop: '8px' } },
        field('内存耗尽时', h('select', { 'data-cm-select': '', value: oomGroupOn ? '1' : '0', onChange: e => setOomGroupOn(e.target.value === '1') },
          h('option', { value: '0' }, '只杀一个进程'),
          h('option', { value: '1' }, '整组一起终止（oom.group）')))),
      h('div', { 'data-cm-actions': '' },
        h('div', { 'data-cm-grow': '' }),
        h('button', { 'data-cm-btn': '', 'data-primary': '', disabled: resourceBusy, onClick: saveResources }, resourceBusy ? '应用中…' : '立即生效')),
      liveInfo
        ? h('div', { 'data-cm-dim': '', 'data-cm-mono': '', style: { marginTop: '6px', fontSize: 'var(--cm-f-xs)', lineHeight: '1.7' } },
          'cgroup 实时值：cpuset=' + (liveInfo.cpuset || '不限')
          + '，cpu.max=' + (cpuQuotaFromMax(liveInfo.cpuMax) ? cpuQuotaFromMax(liveInfo.cpuMax) + ' 核' : '不限')
          + '，cpu.weight=' + (liveInfo.cpuWeight || '—')
          + '，memory.max=' + (liveInfo.memoryMax === 'max' ? '不限' : (humanBytes(liveInfo.memoryMax) || '—'))
          + (liveInfo.memoryCurrent ? '（已用 ' + humanBytes(liveInfo.memoryCurrent) + '）' : '')
          + '，swap.max=' + (liveInfo.swapMax === 'max' ? '不限' : (humanBytes(liveInfo.swapMax) || '—'))
          + '，pids=' + (liveInfo.pidsCurrent || '—') + '/' + (liveInfo.pidsMax === 'max' ? '不限' : (liveInfo.pidsMax || '—'))
          + '，io.weight=' + (ioWeightValue(liveInfo.ioWeight) || '—'))
        : null,
      resourceToast
        ? h('div', { ...(resourceToast.bad ? { 'data-cm-warn': '' } : { 'data-cm-dim': '' }), style: { marginTop: '6px' } }, resourceToast.text)
        : null),
  )
}


/* ───────────────── 容器内网络排障 ───────────────── */

export function ContainerDiagnosePane({ nodeId, name, running }) {
  const [state, setState] = React.useState(null)
  const [error, setError] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const [host, setHost] = React.useState('223.5.5.5')
  const [port, setPort] = React.useState('443')

  const run = React.useCallback(async () => {
    setBusy(true)
    setError('')
    try {
      const query = '/diagnose?node=' + encodeURIComponent(nodeId) +
        '&ref=' + encodeURIComponent(name) +
        '&host=' + encodeURIComponent(host) +
        '&port=' + encodeURIComponent(port)
      setState(await jget(query))
    } catch (err) {
      setState(null)
      setError(err && err.message ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }, [nodeId, name, host, port])

  React.useEffect(() => {
    if (running) run()
    // 只在挂上 / 容器名变化时自动跑一次；host / port 改了要点按钮，别每敲一个字就进容器。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, nodeId, name])

  if (!running) {
    return h('div', { 'data-cm-card': '' },
      h('div', { 'data-cm-hintbox': '' },
        '容器没在运行。诊断要进容器里跑 ip / getent / nc，起它一下再来。'))
  }

  const notes = state && Array.isArray(state.notes) ? state.notes : []
  const sections = state && Array.isArray(state.sections) ? state.sections : []

  return h('div', { 'data-cm-diag': '' },
    h('div', { 'data-cm-fhead': '' },
      h('span', { 'data-cm-dim': '' }, '目标'),
      h('input', {
        'data-cm-input': '',
        'data-cm-diaghost': '',
        value: host,
        onChange: event => setHost(event.target.value),
        placeholder: '223.5.5.5',
      }),
      h('input', {
        'data-cm-input': '',
        'data-cm-diagport': '',
        value: port,
        onChange: event => setPort(event.target.value),
        placeholder: '443',
      }),
      h('button', { 'data-cm-btn': '', 'data-primary': '', disabled: busy, onClick: run }, busy ? '跑…' : '跑一遍')),
    error ? h('div', { 'data-cm-warn': '' }, error) : null,
    notes.length
      ? h('div', { 'data-cm-dnotes': '' },
        notes.map((note, index) => h('div', {
          key: 'note-' + index,
          'data-cm-dnote': '',
          'data-level': note.level,
        }, note.text)))
      : null,
    sections.length
      ? h('div', { 'data-cm-dsecs': '' },
        sections.map(section => h('details', {
          key: section.id,
          'data-cm-dsec': '',
          open: section.id === 'routes' || undefined,
        },
        h('summary', {}, section.label),
        h('pre', { 'data-cm-dout': '' }, section.text || '（没有输出）'))))
      : (busy ? h('div', { 'data-cm-dim': '' }, '进容器跑诊断…') : h('div', { 'data-cm-dim': '' }, '还没有结果。')),
  )
}

/* ───────────────── 容器内文件（浏览 / 编辑 / 上传下载） ───────────────── */

export function ContainerFilesPane({ nodeId, name, nodeKind, running, onToast }) {
  const lxc = nodeKind === 'lxc'
  const [path, setPath] = React.useState('/')
  const [dir, setDir] = React.useState(null)
  const [error, setError] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const [open, setOpen] = React.useState(null)
  const [draft, setDraft] = React.useState('')
  const [saving, setSaving] = React.useState(false)
  const [newDir, setNewDir] = React.useState('')
  const [removing, setRemoving] = React.useState('')
  const [uploading, setUploading] = React.useState(false)
  const query = '?node=' + encodeURIComponent(nodeId) + '&ref=' + encodeURIComponent(name)

  const load = React.useCallback(async target => {
    setBusy(true)
    setError('')
    try {
      setDir(await jget('/files' + query + '&path=' + encodeURIComponent(target)))
    } catch (err) {
      setDir(null)
      setError(err && err.message ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }, [query])

  React.useEffect(() => { load('/') }, [load])

  function goTo(target) {
    setOpen(null)
    setDraft('')
    setPath(target)
    load(target)
  }

  function join(dirPath, name) {
    return (dirPath === '/' ? '' : dirPath) + '/' + name
  }

  async function openEntry(entry) {
    const target = join(path, entry.name)
    if (entry.type === 'dir') {
      goTo(target)
      return
    }
    if (entry.size > FILE_VIEW_LIMIT) {
      setError('这个文件 ' + sizeText(entry.size) + '，超过 8MB，不在面板里打开。用「终端」看它。')
      return
    }
    setBusy(true)
    setError('')
    try {
      const read = await jget('/files/read' + query + '&path=' + encodeURIComponent(target))
      setOpen({ ...read, original: read.text == null ? '' : read.text })
      setDraft(read.text == null ? '' : read.text)
    } catch (err) {
      setError(err && err.message ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  async function save() {
    if (!open || open.binary) return
    setSaving(true)
    setError('')
    try {
      await jpost('/files/write', { node: nodeId, ref: name, path: open.path, text: draft })
      setOpen({ ...open, original: draft, size: draft.length })
      if (onToast) onToast('已写入 ' + open.path)
      load(path)
    } catch (err) {
      setError('写不进去：' + (err && err.message ? err.message : String(err)))
    } finally {
      setSaving(false)
    }
  }

  async function makeDir() {
    const dirName = newDir.trim()
    if (!dirName) return
    setError('')
    try {
      await jpost('/files/mkdir', { node: nodeId, ref: name, path: join(path, dirName) })
      setNewDir('')
      if (onToast) onToast('建好了 ' + join(path, dirName))
      load(path)
    } catch (err) {
      setError('建不了：' + (err && err.message ? err.message : String(err)))
    }
  }

  async function removeEntry(entryName) {
    setError('')
    try {
      await jpost('/files/remove', { node: nodeId, ref: name, path: join(path, entryName) })
      setRemoving('')
      if (onToast) onToast('删掉了 ' + join(path, entryName))
      load(path)
    } catch (err) {
      setError('删不掉：' + (err && err.message ? err.message : String(err)))
    }
  }

  function onUpload(event) {
    const file = event.target.files && event.target.files[0]
    event.target.value = ''
    if (!file) return
    if (file.size > FILE_VIEW_LIMIT) {
      setError('这个文件 ' + sizeText(file.size) + '，超过 8MB，传不上去。用「终端」里的工具传大文件。')
      return
    }
    setUploading(true)
    setError('')
    const reader = new FileReader()
    reader.onerror = () => { setUploading(false); setError('读本地文件失败。') }
    reader.onload = async () => {
      try {
        const text = String(reader.result || '')
        const base64 = text.slice(text.indexOf(',') + 1)
        await jpost('/files/write', { node: nodeId, ref: name, path: join(path, file.name), base64 })
        if (onToast) onToast('传上去了 ' + file.name)
        load(path)
      } catch (err) {
        setError('传不上去：' + (err && err.message ? err.message : String(err)))
      } finally {
        setUploading(false)
      }
    }
    reader.readAsDataURL(file)
  }

  function crumbs() {
    const parts = String(path).split('/').filter(Boolean)
    const nodes = [h('button', {
      key: 'root',
      'data-cm-crumb': '',
      onClick: () => goTo('/'),
    }, '/')]
    let built = ''
    for (const part of parts) {
      built += '/' + part
      nodes.push(h('span', { key: 'sep-' + built, 'data-cm-crumbsep': '' }, '›'))
      nodes.push(h('button', {
        key: built,
        'data-cm-crumb': '',
        onClick: () => goTo(built),
      }, part))
    }
    return nodes
  }

  const dirty = Boolean(open) && !open.binary && draft !== open.original
  const entries = dir && Array.isArray(dir.entries) ? dir.entries : []

  const head = h('div', { 'data-cm-fhead': '' },
    h('div', { 'data-cm-crumbs': '' }, crumbs()),
    h('div', { 'data-cm-facts': '' },
      h('button', {
        'data-cm-btn': '', 'data-cm-compact': '',
        disabled: busy,
        onClick: () => load(path),
      }, busy ? '读…' : '刷新'),
      // 上传用 <label> 包一个隐藏 input：浏览器自己会打开文件选择框，
      // 不需要 useRef + .click()（那样还得担心 ref 被当成字符串传下去）。
      h('label', {
        'data-cm-btn': '', 'data-cm-compact': '',
        'data-upload': uploading ? 'busy' : 'idle',
        title: '上传文件到当前目录',
        style: { cursor: uploading ? 'progress' : 'pointer' },
      },
      uploading ? '传…' : '上传',
      h('input', { type: 'file', style: { display: 'none' }, onChange: onUpload })),
      h('input', {
        'data-cm-input': '',
        'data-cm-fnew': '',
        placeholder: '新目录名',
        value: newDir,
        onChange: event => setNewDir(event.target.value),
        onKeyDown: event => { if (event.key === 'Enter') makeDir() },
      }),
      h('button', { 'data-cm-btn': '', 'data-cm-compact': '', onClick: makeDir, disabled: !newDir.trim() }, '建目录')))

  let paneBody = null
  if (!lxc && !running) {
    paneBody = h('div', { 'data-cm-hintbox': '' },
      '容器没在运行。Podman 列目录要进容器里跑命令，所以现在列不出来；已经知道路径的单个文件仍可读写。')
  } else if (error && !dir) {
    paneBody = h('div', { 'data-cm-warn': '' }, error)
  } else if (busy && !dir) {
    paneBody = h('div', { 'data-cm-dim': '' }, '读目录…')
  } else {
    const rows = entries.map(entry => {
      const active = Boolean(open) && open.path === join(path, entry.name)
      const confirmHere = removing === entry.name
      return h('div', {
        key: entry.name,
        'data-cm-frow': '',
        ...(active ? { 'data-on': '' } : {}),
      },
      h('button', {
        'data-cm-fopen': '',
        'data-kind': entry.type,
        title: entry.type === 'dir' ? '进这个目录' : '打开这个文件',
        onClick: () => openEntry(entry),
      },
      h('span', { 'data-cm-ficon': '', 'data-kind': entry.type }, entry.type === 'dir' ? '▸' : entry.type === 'symlink' ? '↗' : '·'),
      h('span', { 'data-cm-fname': '' }, entry.name)),
      h('span', { 'data-cm-fsize': '' }, entry.type === 'dir' ? '目录' : sizeText(entry.size)),
      confirmHere
        ? h('span', { 'data-cm-facts': '' },
          h('button', { 'data-cm-btn': '', 'data-cm-compact': '', 'data-danger': '', onClick: () => removeEntry(entry.name) }, '真删'),
          h('button', { 'data-cm-btn': '', 'data-cm-compact': '', onClick: () => setRemoving('') }, '算了'))
        : h('button', {
          'data-cm-btn': '', 'data-cm-compact': '',
          title: '删掉 ' + entry.name,
          onClick: () => setRemoving(entry.name),
        }, '删'))
    })
    paneBody = h('div', { 'data-cm-flist': '' },
      path === '/' ? null : h('div', { 'data-cm-frow': '', key: '..' },
        h('button', { 'data-cm-fopen': '', 'data-kind': 'dir', onClick: () => goTo(fileParentOf(path)) },
          h('span', { 'data-cm-ficon': '', 'data-kind': 'dir' }, '←'),
          h('span', { 'data-cm-fname': '' }, '..'))),
      rows.length ? rows : h('div', { 'data-cm-dim': '' }, '这个目录是空的。'),
      dir && dir.truncated ? h('div', { 'data-cm-dim': '' }, '项太多，只列了前 2000 个。') : null)
  }

  const editorBody = open
    ? h('div', { 'data-cm-feditor': '' },
      h('div', { 'data-cm-feh': '' },
        h('div', { 'data-cm-fename': '', title: open.path }, open.path),
        h('div', { 'data-cm-facts': '' },
          h('span', { 'data-cm-dim': '' }, sizeText(open.size) + (open.binary ? ' · 二进制' : ' ·utf8')),
          open.binary
            ? h('button', { 'data-cm-btn': '', 'data-cm-compact': '', onClick: () => downloadBytes(open.name, open.base64) }, '下载')
            : h('button', {
              'data-cm-btn': '', 'data-cm-compact': '',
              onClick: () => downloadText(open.name, draft),
            }, '下载'),
          h('button', { 'data-cm-btn': '', 'data-cm-compact': '', onClick: () => { setOpen(null); setDraft('') } }, '关闭'))),
      open.binary
        ? h('div', { 'data-cm-hintbox': '' }, '这是二进制文件，面板里只给下载，不在文本框里改。')
        : h('textarea', {
          'data-cm-ftext': '',
          spellCheck: false,
          value: draft,
          onChange: event => setDraft(event.target.value),
        }),
      h('div', { 'data-cm-facts': '' },
        !open.binary && dirty
          ? h('button', { 'data-cm-btn': '', 'data-primary': '', 'data-cm-compact': '', disabled: saving, onClick: save }, saving ? '写…' : '保存')
          : null,
        !open.binary && dirty ? h('span', { 'data-cm-dim': '' }, '改过，没保存') : null,
        !open.binary && !dirty ? h('span', { 'data-cm-dim': '' }, '没有改动') : null))
    : null

  return h('div', { 'data-cm-files': '' },
    head,
    error && dir ? h('div', { 'data-cm-warn': '' }, error) : null,
    h('div', { 'data-cm-fgrid': '' },
      h('div', { 'data-cm-fcol': '' }, paneBody),
      editorBody))
}
