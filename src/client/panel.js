import React from 'react'
import { h, jget, jpost, t, noteJobResult, REFRESH_MS, JOB_SINK } from './runtime.js'
import { stateTone, containerTone, exitCodeHint, exitCodeShort, stateLabel, containerIps, trendOf, CPU_HISTORY, LOAD_HISTORY, sizeText, formatUptime, stampName, draftFrom, macSwapText, JOB_STATE_TEXT, jobClock, expiryText } from './format.js'
import { Dot, Glyph, DataTile, InfoCell, kv, PaneBoundary, useStats, useHostHistory, HostSpark, RowBars, Meter, TabContent, useHostNet, planBlock, VIEWS, PODMAN_TABS, LXC_TABS, HOST_TABS } from './ui.js'
import { HostInterfacesView, HostRoutesView, FirewallPane, DiagnosePane, HostDnsView } from './host-net.js'
import { CapabilityPane, ActivityPane, TerminalPane } from './ops.js'
import { SystemMonitorPane } from './system-monitor.js'
import { SecretsPane, PodsPane, QuadletPane, ProjectsPane, ImagesPane, VolumesPane } from './podman.js'
import { LxcCloneCard, LxcImagesPane, LxcStoragePane, LxcBackupPane } from './lxc.js'
import { LimitsCard, ContainerMore, LogsPane, PodmanConfigPane, LxcConfigShell, ContainerDiagnosePane, ContainerFilesPane } from './container-config.js'
import { CreateContainerForm, NetworkCreateForm } from './forms.js'

/* ───────────────────────── 面板 ───────────────────────── */

export function Panel() {
  const [snap, setSnap] = React.useState(null)
  const [error, setError] = React.useState(null)
  const [loading, setLoading] = React.useState(true)
  // 顶部四段：Podman / LXC / 宿主网络 / 活动。两套运行时彻底分页，不再混在「容器」里。
  const [view, setView] = React.useState('podman')
  // 子 tab 按页分开存，切页不会把位置弄丢。
  const [podmanTab, setPodmanTab] = React.useState('containers')
  const [lxcTab, setLxcTab] = React.useState('containers')
  const [hostTab, setHostTab] = React.useState('interfaces')
  const [selected, setSelected] = React.useState(null)
  const [tab, setTab] = React.useState('overview')
  const [filter, setFilter] = React.useState('')
  const [nodeFilter, setNodeFilter] = React.useState(null)
  const [toast, setToast] = React.useState(null)
  const [busy, setBusy] = React.useState(false)
  const [createDraft, setCreateDraft] = React.useState(null)
  const [confirmDelete, setConfirmDelete] = React.useState(null)
  const [picked, setPicked] = React.useState([])
  const [renameDraft, setRenameDraft] = React.useState(null)
  const [commitDraft, setCommitDraft] = React.useState(null)
  const alive = React.useRef(true)

  // 任务抽屉：长操作（克隆/快照/导出/提交）不在请求里干等，进度落在这里。
  const [jobsOpen, setJobsOpen] = React.useState(false)
  const [jobState, setJobState] = React.useState({ jobs: [], summary: null })
  const [jobError, setJobError] = React.useState(null)
  const [jobTailId, setJobTailId] = React.useState('')

  // 实时占用：提前算好，容器行和概览卡都用同一份。
  const liveNode = snap && Array.isArray(snap.nodes) ? (snap.nodes.find(item => item.kind === 'podman') || null) : null
  const liveNodeId = liveNode ? liveNode.id : ''
  // 可用节点各要一份占用；不可用的请求过去也只会拿到原因，白跑一趟。
  const liveNodeIds = React.useMemo(() => {
    if (!snap || !Array.isArray(snap.nodes)) return []
    return snap.nodes.filter(item => item.available).map(item => item.id)
  }, [snap])
  const liveByNode = useStats(liveNodeIds)
  // 宿主负载的历史窗口：服务端 30 秒一个点，这里只挑要看的跨度。
  const [hostMinutes, setHostMinutes] = React.useState(60)
  const historyNodeId = liveNodeId || (liveNodeIds[0] || '')
  const hostHistory = useHostHistory(historyNodeId, hostMinutes)
  const [netEditing, setNetEditing] = React.useState('')
  const hostNet = useHostNet()

  /** LXC 可选的网桥：宿主上真实存在的 bridge（docker0 除外，别把容器塞进 docker 的桥）。 */
  const lxcBridges = React.useMemo(() => {
    const list = (hostNet.data && hostNet.data.interfaces) || []
    return list
      .filter(item => item.type === 'bridge' && item.name !== 'docker0')
      .map(item => {
        const v4 = (item.addresses || []).filter(entry => entry.family === 'inet')[0]
        return {
          name: item.name,
          address: v4 ? v4.address + '/' + v4.prefix : '',
          state: item.state,
        }
      })
      .sort((left, right) => {
        const rank = name => (name === 'lxcbr0' ? 0 : name === 'br0' ? 1 : 2)
        const diff = rank(left.name) - rank(right.name)
        return diff !== 0 ? diff : left.name.localeCompare(right.name)
      })
  }, [hostNet.data])

  const load = React.useCallback(async (force) => {
    try {
      const data = await jget('/state' + (force ? '?refresh=1' : ''))
      if (!alive.current) return
      setSnap(data)
      setError(null)
    } catch (e) {
      if (alive.current) setError(e instanceof Error ? e : new Error(String(e)))
    } finally {
      if (alive.current) setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    alive.current = true
    load(false)
    let timer = null
    const tick = () => {
      timer = setTimeout(() => {
        if (document.hidden) {
          tick()
          return
        }
        load(false).then(tick, tick)
      }, REFRESH_MS)
    }
    tick()
    const onVisible = () => { if (!document.hidden) load(false) }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      alive.current = false
      if (timer) clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [load])

  React.useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 5200)
    return () => clearTimeout(timer)
  }, [toast])

  // 子组件把「有任务了」推给抽屉：挂载时接上，卸载时摘掉。
  React.useEffect(() => {
    JOB_SINK.open = () => setJobsOpen(true)
    return () => { JOB_SINK.open = () => {} }
  }, [])

  /**
   * 任务轮询：抽屉关着又没活儿的时候 8 秒看一眼（只是读一个 json，不打 podman）；
   * 有活儿或者抽屉开着就 1.5 秒一跳。别让它跟主循环一样永远 4 秒刷。
   */
  React.useEffect(() => {
    let stopped = false
    let timer = null
    let hasWork = false
    const tick = async () => {
      if (!stopped && !document.hidden) {
        try {
          const data = await jget('/jobs')
          if (!stopped && data) {
            const summary = data.summary || null
            hasWork = Boolean(summary && summary.running + summary.queued > 0)
            setJobState({ jobs: Array.isArray(data.jobs) ? data.jobs : [], summary })
            setJobError(null)
          }
        } catch (e) {
          setJobError(e && e.message ? e.message : String(e))
        }
      }
      if (stopped) return
      timer = setTimeout(tick, hasWork || jobsOpen ? 1500 : 8000)
    }
    tick()
    return () => {
      stopped = true
      if (timer) clearTimeout(timer)
    }
  }, [jobsOpen])

  async function cancelJob(id) {
    try {
      await jpost('/jobs/' + encodeURIComponent(id) + '/cancel', {})
      setToast('已请求取消，正在收尾')
    } catch (e) {
      setToast({ bad: true, text: e && e.message ? e.message : String(e) })
    }
  }

  async function retryJob(id) {
    try {
      await jpost('/jobs/' + encodeURIComponent(id) + '/retry', {})
      setToast('已重新入队')
    } catch (e) {
      setToast({ bad: true, text: e && e.message ? e.message : String(e) })
    }
  }

  const nodes = snap ? snap.nodes : []
  const containers = snap ? snap.containers : []
  const networks = snap ? snap.networks : []
  const pending = (snap && snap.pending) ? snap.pending : []
  const jobSummary = jobState.summary || (snap && snap.jobs) || null
  const jobsList = jobState.jobs
  const activeJobCount = jobSummary ? jobSummary.running + jobSummary.queued : 0

  const shown = containers.filter(container => {
    if (nodeFilter && container.nodeId !== nodeFilter) return false
    if (!filter.trim()) return true
    const needle = filter.trim().toLowerCase()
    return String(container.name).toLowerCase().includes(needle) ||
      String(container.image ?? '').toLowerCase().includes(needle) ||
      String(container.state ?? '').toLowerCase().includes(needle)
  })

  const selectedContainer = selected
    ? containers.find(container => container.nodeId === selected.node && (container.name === selected.ref || container.id === selected.ref)) ?? null
    : null

  async function run(promise, successText) {
    setBusy(true)
    try {
      const result = await promise
      if (result && result.status === 'pending') {
        setToast('已挂起，等待你在下面「待确认」里点确认：' + (result.message || result.summary || ''))
      } else if (successText) {
        setToast(successText)
      }
      await load(true)
      return result
    } catch (e) {
      setToast({ bad: true, text: (e && e.message) ? e.message : String(e) })
      return null
    } finally {
      setBusy(false)
    }
  }

  async function startFromContainer(container) {
    try {
      const detail = await jget('/containers/' + encodeURIComponent(container.nodeId) + '/' + encodeURIComponent(container.name))
      setCreateDraft(draftFrom(container, detail))
      setTab('create')
      setToast('已把配置填进「新建」，环境变量的值不会回填（面板只读得到键名）。')
    } catch (e) {
      setToast('读详情失败：' + (e && e.message ? e.message : String(e)))
    }
  }

  function act(container, action) {
    if (action === 'delete' && !window.confirm(`删除 ${container.name}？\n\n这会先挂起，确认后不可撤销。`)) return
    run(jpost('/actions', { node: container.nodeId, ref: container.name, action }), `${container.name}：${action} 已发出`)
  }

  async function doRename(container, value) {
    const next = String(value ?? '').trim()
    if (!next) { setToast({ bad: true, text: '新名字不能空。' }); return }
    if (next === container.name) { setToast({ bad: true, text: '新旧名字一样，不用改。' }); return }
    setBusy(true)
    try {
      await jpost('/containers/' + encodeURIComponent(container.nodeId) + '/' + encodeURIComponent(container.name) + '/rename', { name: next })
      setRenameDraft(null)
      setSelected({ node: container.nodeId, ref: next })
      setToast({ text: '改名了：' + container.name + ' → ' + next })
      load(false)
    } catch (e) {
      setToast({ bad: true, text: e && e.message ? e.message : String(e) })
    } finally {
      setBusy(false)
    }
  }

  async function doCommit(container, value) {
    const image = String(value ?? '').trim()
    if (!image) { setToast({ bad: true, text: '要给个镜像名，比如 local/名字:日期。' }); return }
    setBusy(true)
    try {
      const result = await jpost('/containers/' + encodeURIComponent(container.nodeId) + '/' + encodeURIComponent(container.name) + '/commit', { image })
      setCommitDraft(null)
      const queued = noteJobResult(result)
      if (queued) {
        setToast({ text: queued })
      } else if (result && result.status === 'pending') {
        setToast('提交已在「待确认」里挂起 —— 去页面底部点一下才真的做。')
      } else {
        setToast({ text: '已提交成镜像 ' + image })
      }
      load(false)
    } catch (e) {
      setToast({ bad: true, text: e && e.message ? e.message : String(e) })
    } finally {
      setBusy(false)
    }
  }

  /** 批量启停：串行跑，逐条汇总，别把 N 个写请求一次砸出去。 */
  async function runBatch(action) {
    if (picked.length === 0) { setToast({ bad: true, text: '先勾几个容器。' }); return }
    setBusy(true)
    let done = 0
    const failed = []
    for (const key of picked) {
      const slash = key.indexOf('/')
      const node = key.slice(0, slash)
      const ref = key.slice(slash + 1)
      try {
        await jpost('/actions', { node, ref, action })
        done += 1
      } catch (e) {
        failed.push(ref + '：' + (e && e.message ? e.message : String(e)))
      }
    }
    setBusy(false)
    setPicked([])
    setToast({
      bad: failed.length > 0,
      text: '批量' + action + '：成了 ' + done + ' 个' +
        (failed.length ? '，失败 ' + failed.length + ' 个 — ' + failed.slice(0, 2).join('；') : ''),
    })
    load(false)
  }

  async function confirmPending(token) {
    setBusy(true)
    try {
      const result = await jpost('/actions/confirm', { token })
      const queued = noteJobResult(result && result.result)
      setToast(queued ? '已入队：' + queued : '已执行。')
      load(false)
    } catch (e) {
      setToast({ bad: true, text: e && e.message ? e.message : String(e) })
    } finally {
      setBusy(false)
    }
  }

  function cancelPending(token) {
    run(jpost('/actions/cancel', { token }), '已取消。')
  }

  /**
   * 「＋ 新建」跟着当前页走：在 LXC 页就建 LXC，其余回 Podman。
   * 必须留在 Panel 内部 —— 它要用 Panel 里的 setter，搬到模块级就是 ReferenceError。
   */
  function startCreate() {
    setCreateDraft(null)
    setSelected(null)
    setTab('create')
    if (view === 'lxc') {
      setLxcTab('containers')
      return
    }
    setView('podman')
    setPodmanTab('containers')
  }

  /** 节点分组上的「网络」按钮：跳进那一页的网络子 tab，并把这个节点筛上。 */
  function openNodeNetworks(node) {
    setSelected(null)
    setNodeFilter(node.id)
    if (node.kind === 'lxc') {
      setView('lxc')
      setLxcTab('networks')
      return
    }
    setView('podman')
    setPodmanTab('networks')
  }
  /* ── 顶栏 ── */
  const top = h('div', { key: 'top', 'data-cm-top': '' },
    h('div', { key: 'title' },
      h('div', { 'data-cm-title': '' }, '容器台'),
      h('div', { 'data-cm-sub': '' },
        loading
          ? '读取中…'
          /* 待确认 > 0 时单独挂琥珀色，这是整个页面唯一需要人动手的信号 */
          : [
            containers.length + ' 个容器 · ' + networks.length + ' 个网络',
            h('span', {
              key: 'pending',
              'data-cm-pendingbadge': '',
              ...(pending.length > 0 ? { 'data-on': '' } : {}),
            }, pending.length > 0 ? pending.length + ' 条待确认' : ' · ' + pending.length + ' 条待确认'),
            h('button', {
              key: 'jobs',
              'data-cm-jobbadge': '',
              ...(activeJobCount > 0 || jobsOpen ? { 'data-on': '' } : {}),
              title: '长操作（克隆 / 快照 / 导出 / 提交）在队列里跑，关掉页面也继续',
              onClick: () => setJobsOpen(open => !open),
            }, activeJobCount > 0
              ? ' · ' + (jobSummary.running > 0
                ? jobSummary.running + ' 个任务在跑'
                : jobSummary.queued + ' 个任务排队')
              : ' · 任务'),
          ])),
    h('div', { key: 'nav', 'data-cm-nav': '' },
      ...VIEWS.map(entry => h('button', {
        key: entry[0],
        ...(view === entry[0] ? { 'data-on': '' } : {}),
        onClick: () => setView(entry[0]),
      }, entry[1]))),
    h('div', { key: 'grow', 'data-cm-grow': '' }),
    h('div', { key: 'chips', 'data-cm-chips': '' },
      ...nodes.filter(node => node.kind === (view === 'lxc' ? 'lxc' : 'podman')).map(node => h('button', {
        key: node.id,
        'data-cm-chip': '',
        ...(nodeFilter === node.id ? { 'data-on': '' } : {}),
        title: node.available ? `${node.kind} / ${node.transport}` : (node.reason || '不可用'),
        onClick: () => setNodeFilter(nodeFilter === node.id ? null : node.id),
      }, (node.available ? '● ' : '○ ') + node.label))),
    h('button', {
      key: 'new',
      'data-cm-btn': '',
      'data-primary': '',
      onClick: startCreate,
    }, '+ 新建'),
    h('button', {
      key: 'refresh',
      'data-cm-btn': '',
      disabled: busy,
      onClick: () => run(load(true), '已刷新'),
    }, h('span', { 'data-cm-pulsedot': '' }), '刷新'),
  )

  /* ── 左侧列表 ── */
  const listChildren = []
  listChildren.push(h('div', { key: 'search', 'data-cm-search': '' },
    h('div', { 'data-cm-searchwrap': '' },
      h('span', { 'data-cm-sicon': '' }, h(Glyph, { name: 'search', size: 14 })),
      h('input', {
        placeholder: '筛选容器 / 镜像 / 状态',
        value: filter,
        onChange: event => setFilter(event.target.value),
      }))))
  // 页面已经按运行时分开了，列表就只遍历当前这一类的节点。
  const activeKind = view === 'lxc' ? 'lxc' : 'podman'
  const kindNodes = nodes.filter(node => node.kind === activeKind)
  const groups = []
  for (const node of kindNodes) {
    if (nodeFilter && node.id !== nodeFilter) continue
    const nodeContainers = shown.filter(container => container.nodeId === node.id)
    groups.push(h('div', { key: 'g-' + node.id, 'data-cm-group': '' },
      h('div', { 'data-cm-ghead': '' },
        h(Dot, { tone: node.available ? 'on' : 'off' }),
        h('span', null, node.label),
        h('span', { 'data-cm-dim': '' }, ` ${node.kind}`),
        h('div', { 'data-cm-grow': '' }),
        h('button', {
          'data-cm-btn': '',
          style: { padding: '1px 7px', fontSize: 'var(--cm-f-xs)' },
          onClick: () => openNodeNetworks(node),
        }, '网络')),
      node.available
        ? (nodeContainers.length === 0
          ? h('div', { 'data-cm-nodehint': '' }, '（这个节点上没有容器）')
          : nodeContainers.map(container => containerRow(container, node, liveByNode.get(node.id) || null)))
        : h('div', { 'data-cm-nodehint': '' },
          '不可用：' + (node.reason || '未知原因'),
          node.hintText ? h('div', { 'data-cm-mono': '', style: { marginTop: '3px' } }, node.hintText) : null),
    ))
  }
  if (groups.length === 0) {
    if (loading) {
      groups.push(h('div', { key: 'skel', 'data-cm-skeleton': '' },
        h('div', { key: 'sk1' }), h('div', { key: 'sk2' }), h('div', { key: 'sk3' })))
    } else {
      groups.push(h('div', { key: 'empty', 'data-cm-empty': '' },
        '没有可用节点。',
        h('div', { style: { marginTop: '10px' } },
          h('button', { 'data-cm-btn': '', onClick: () => load(true) }, '重新读取'))))
    }
  }
  if (picked.length > 0) {
    listChildren.push(h('div', { key: 'bulk', 'data-cm-bulk': '' },
      h('span', { 'data-cm-dim': '' }, '选了 ' + picked.length + ' 个'),
      h('div', { 'data-cm-grow': '' }),
      h('button', { 'data-cm-btn': '', disabled: busy, onClick: () => runBatch('start') }, '启动'),
      h('button', { 'data-cm-btn': '', disabled: busy, onClick: () => runBatch('stop') }, '停止'),
      h('button', { 'data-cm-btn': '', disabled: busy, onClick: () => runBatch('restart') }, '重启'),
      h('button', { 'data-cm-btn': '', onClick: () => setPicked([]) }, '清空')))
  }
  listChildren.push(h('div', { key: 'scroll', 'data-cm-scroll': '' }, ...groups))

  const list = h('div', { key: 'list', 'data-cm-list': '' }, listChildren)

  /* ── 右侧 ── */
  const selectedNode = selected ? nodes.find(item => item.id === selected.node) : null
  const isLxc = Boolean(selectedNode && selectedNode.kind === 'lxc')
  // 层级分开：新建容器、宿主网络都是「整台机器」的事，挂在单个容器底下会让人以为
  // 是在这个容器里新建什么。选中容器时只留属于它的那几页。
  // 快照与挂载点是 LXC 独有的，Podman 那边靠 compose 文件与卷。
  // 快照与挂载不再是独立 tab：它们跟网卡一样都是「这个容器的配置」，
  // 只是低频得多，收进配置页的分段控件里。容器级只剩四页。
  const containerTabs = ['overview', 'logs', 'files', 'diagnose', 'config', 'terminal']
  const nodeTabs = ['overview', 'create']
  const tabs = selectedContainer ? containerTabs : nodeTabs
  // tab 是跨层级共用的状态，切换选中对象后旧值可能已经不在这一层里了。
  const activeTab = tabs.includes(tab) ? tab : tabs[0]
  const tabLabels = {
    overview: '概览', create: '新建', networks: '网络', logs: '日志',
    config: '配置', snapshots: '快照', mounts: '挂载', terminal: '终端', files: '文件', diagnose: '诊断',
  }
  const detail = h('div', { key: 'detail', 'data-cm-detail': '' },
    h('div', { 'data-cm-tabs': '' },
      selectedContainer
        ? h('button', {
          key: 'back',
          'data-cm-tab': '',
          'data-cm-back': '',
          title: '回到节点视图',
          onClick: () => { setSelected(null); setTab('overview') },
        }, '← 全部容器')
        : null,
      ...tabs.map(name => h('button', {
        key: name,
        'data-cm-tab': '',
        role: 'tab',
        'aria-selected': activeTab === name ? 'true' : 'false',
        ...(activeTab === name ? { 'data-on': '' } : {}),
        onClick: () => setTab(name),
      }, tabLabels[name]))),
    h('div', { 'data-cm-dbody': '' },
      error && snap ? h('div', { 'data-cm-warn': '', role: 'status' }, '数据已过期：' + String(error)) : null,
      h(PaneBoundary, { key: activeTab, label: tabLabels[activeTab] || activeTab }, h(TabContent, { render: body }))),
  )

  function containerRow(container, node, live) {
    const ips = containerIps(container)
    const usage = live && live.byName ? live.byName.get(container.name) : null
    const active = selected && selected.node === node.id && selected.ref === container.name
    return h('div', {
      key: node.id + '/' + container.name,
      'data-cm-row': '',
      role: 'button',
      tabIndex: 0,
      'aria-pressed': active ? 'true' : 'false',
      ...(active ? { 'data-active': '' } : {}),
      onClick: () => { setSelected({ node: node.id, ref: container.name }); setTab('overview') },
      onKeyDown: event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          setSelected({ node: node.id, ref: container.name })
          setTab('overview')
        }
      },
    },
      h('input', {
        'data-cm-check': '',
        type: 'checkbox',
        checked: picked.includes(node.id + '/' + container.name),
        onClick: event => event.stopPropagation(),
        onChange: () => {
          const key = node.id + '/' + container.name
          setPicked(list => list.includes(key) ? list.filter(item => item !== key) : [...list, key])
        },
      }),
      h(Dot, { tone: stateTone(container.state) }),
      h('div', { 'data-cm-rmain': '' },
        h('div', { 'data-cm-rname': '' }, container.name),
        h('div', { 'data-cm-rmeta': '' },
          [container.state, container.image, ips.join(', ')].filter(Boolean).join(' · '),
          // 有健康检查的容器：健康时不打扰，只在「失败 / 检查中」挂一个字。
          container.health && container.health !== 'healthy'
            ? h('span', {
              'data-cm-health': '',
              'data-tone': container.health,
            }, container.health === 'unhealthy' ? ' 健康检查失败' : ' 健康检查中')
            : null),
        usage
          ? h('div', { 'data-cm-rmeta': '', 'data-cm-live': '' },
            'CPU ' + usage.cpuPercent.toFixed(2) + '% · 内存 ' + sizeText(usage.memUsed))
          : null,
        h(RowBars, { usage })),
      container.state === 'running'
        ? h('button', {
          'data-cm-btn': '',
          style: { padding: '1px 7px', fontSize: 'var(--cm-f-xs)' },
          disabled: busy,
          onClick: event => { event.stopPropagation(); act(container, 'stop') },
        }, '停')
        : h('button', {
          'data-cm-btn': '',
          style: { padding: '1px 7px', fontSize: 'var(--cm-f-xs)' },
          disabled: busy,
          onClick: event => { event.stopPropagation(); act(container, 'start') },
        }, '启'),
    )
  }

  /* ── 右侧内容 ── */
  function body() {
    if (error && !snap) {
      return h('div', { 'data-cm-card': '' },
        h('div', { 'data-cm-warn': '' }, '读不到容器台数据：' + error),
        error && error.hint ? h('div', { 'data-cm-dim': '', style: { marginTop: '6px' } }, error.hint) : null,
        h('div', { 'data-cm-dim': '', style: { marginTop: '6px' } }, '刷新一次；还不行就看 DSH 日志里的 [container-manager]。'))
    }
    if (activeTab === 'create') return createView()
    if (activeTab === 'logs') return logsView()
    if (activeTab === 'files') {
      if (!selectedContainer) return null
      return h(ContainerFilesPane, {
        key: selected.node + ':' + selectedContainer.name,
        nodeId: selected.node,
        name: selectedContainer.name,
        nodeKind: selectedNode ? selectedNode.kind : 'podman',
        running: selectedContainer.state === 'running',
        onToast: setToast,
      })
    }
    if (activeTab === 'diagnose') {
      if (!selectedContainer) return null
      return h(ContainerDiagnosePane, {
        key: selected.node + ':' + selectedContainer.name,
        nodeId: selected.node,
        name: selectedContainer.name,
        running: selectedContainer.state === 'running',
      })
    }
    if (activeTab === 'config') return configView()

    if (activeTab === 'terminal') return terminalView()
    return overviewView()
  }

  function createView() {
    // 页面已经按运行时分开了：在 LXC 页新建就只该出现 LXC 节点，
    // 否则 usable[0] 是 local-podman，表单会落到 Podman 上（看着像「点不动」）。
    const pageKind = view === 'lxc' ? 'lxc' : 'podman'
    const usable = nodes.filter(item => item.available && item.kind === pageKind)
    if (usable.length === 0) {
      return h('div', { 'data-cm-card': '' },
        h('div', { 'data-cm-warn': '' }, '没有可用的节点，建不了容器。'),
        h('div', { 'data-cm-dim': '', style: { marginTop: '6px' } },
          '先看「概览」里节点不可用的原因；LXC 需要先装 helper（sudo bash helper/install-helper.sh）。'))
    }
    const preferred = selected ? usable.find(item => item.id === selected.node) : null
    return h(CreateContainerForm, {
      key: createDraft && createDraft.at ? 'draft-' + createDraft.at : 'blank',
      nodes: usable,
      networks,
      bridges: lxcBridges,
      defaultNodeId: (preferred || usable[0]).id,
      draft: createDraft,
      busy,
      onCreated: (data) => {
        const created = (data && data.created) ? data.created : data
        setCreateDraft(null)
        if (created && created.name) {
          setSelected({ node: created.nodeId, ref: created.name })
          setTab('overview')
          setToast('已创建 ' + created.name + (created.state ? '（' + created.state + '）' : '') + macSwapText(created.swaps))
        } else {
          setToast('已创建')
        }
        void load(true)
      },
    })
  }
  /** 宿主负载：负载 / 内存 / 磁盘，10 秒一份，来自 /stats。 */
  function hostCard() {
    // 宿主就一台：任一节点读到的 host 都是同一份 /proc，挑第一个有值的就行。
    const anyLive = [...liveByNode.values()].find(item => item && item.value) || null
    const host = anyLive && anyLive.value ? anyLive.value.host : null
    if (!host || !host.ok) {
      const problem = anyLive && anyLive.problem ? anyLive.problem : ''
      return h('div', { 'data-cm-card': '' },
        h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, '这台机'),
        h('div', { 'data-cm-dim': '' },
          problem ? '读不到实时占用：' + problem : '读取中…'))
    }
    const memory = host.memory || {}
    const disks = host.disks || []
    const load = host.load || {}
    const tower = disks[0] || null
    const two = value => Number(value || 0).toFixed(2)
    // 有历史就用历史（真曲线），没有就退回内存环（刚开面板时的这十几分钟）。
    const historyPoints = (hostHistory && Array.isArray(hostHistory.series) ? hostHistory.series : [])
      .map(point => Number(point.load))
      .filter(value => Number.isFinite(value))
    const sparkSeries = historyPoints.length >= 2 ? historyPoints : LOAD_HISTORY.slice()
    const sparkLabel = historyPoints.length >= 2
      ? (hostMinutes >= 1440 ? '24 小时' : hostMinutes >= 360 ? '6 小时' : '1 小时') + '内 ' + historyPoints.length + ' 点'
      : '这里还没攒够历史'
    /* 三格 Bento：负载（带折线）/ 内存 / 主盘。数字用同一档大号等宽字，扫一眼就能对齐比较。 */
    return h('div', { 'data-cm-card': '' },
      h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } },
        '这台机',
        h('div', { 'data-cm-grow': '' }),
        h('span', { 'data-cm-hint': '' }, sparkLabel),
        h('button', {
          'data-cm-mon-link': '',
          onClick: () => setView('monitor'),
        }, '完整监控 →')),
      h('div', { 'data-cm-bento': '' },
        h('div', { key: 'load', 'data-cm-tile': '' },
          h('div', { 'data-cm-tilehead': '' },
            h('span', { 'data-cm-tileicon': '' }, h(Glyph, { name: 'activity', size: 13 })),
            '负载',
            h('div', { 'data-cm-grow': '' }),
            h('div', { 'data-cm-range': '' },
              ...[['60', '1h'], ['360', '6h'], ['1440', '24h']].map(entry => h('button', {
                key: entry[0],
                'data-cm-rangeitem': '',
                ...(String(hostMinutes) === entry[0] ? { 'data-on': '' } : {}),
                onClick: () => setHostMinutes(Number(entry[0])),
              }, entry[1])))),
          h('div', { 'data-cm-big': '', key: String(load.one) }, two(load.one)),
          h('div', { 'data-cm-tilesub': '' }, '5 分 ' + two(load.five) + ' · 15 分 ' + two(load.fifteen)),
          h(HostSpark, { series: sparkSeries })),
        h('div', { key: 'mem', 'data-cm-tile': '' },
          h('div', { 'data-cm-tilehead': '' },
            h('span', { 'data-cm-tileicon': '' }, h(Glyph, { name: 'cpu', size: 13 })),
            '内存'),
          h('div', { 'data-cm-big': '', key: String(memory.percent || 0) }, String(memory.percent || 0),
            h('span', { 'data-cm-bigunit': '' }, '%')),
          h('div', { 'data-cm-tilesub': '' }, sizeText(memory.used) + ' / ' + sizeText(memory.total)),
          h(Meter, { percent: memory.percent, tall: true })),
        h('div', { key: 'disk', 'data-cm-tile': '' },
          h('div', { 'data-cm-tilehead': '' },
            h('span', { 'data-cm-tileicon': '' }, h(Glyph, { name: 'disk', size: 13 })),
            '磁盘' + (tower ? ' ' + tower.mount : '')),
          tower
            ? h('div', { 'data-cm-big': '', key: String(tower.percent || 0) }, String(tower.percent || 0),
              h('span', { 'data-cm-bigunit': '' }, '%'))
            : h('div', { 'data-cm-big': '' }, '—'),
          h('div', { 'data-cm-tilesub': '' },
            tower ? sizeText(tower.used) + ' / ' + sizeText(tower.total) : '读不到磁盘'),
          tower ? h(Meter, { percent: tower.percent, tall: true }) : null)))
  }

  /**
   * 节点技术栈拆成独立徽章。以前是一串 · 拼起来的灰字，扫不出「哪一版 / 是不是 rootless」；
   * 拆成等宽小胶囊之后，两台节点的差异一眼就能对齐比。
   */
  function techBadges(node) {
    const detail = node.detail || {}
    if (node.kind === 'podman') {
      return [
        'podman ' + (detail.version ?? '?'),
        detail.rootless ? 'rootless' : 'rootful',
        detail.networkBackend ? 'net ' + detail.networkBackend : '',
        detail.kernel ? 'kernel ' + detail.kernel : '',
        detail.cgroupVersion ? 'cgroup v' + detail.cgroupVersion : '',
      ].filter(Boolean)
    }
    return [
      'lxc ' + (detail.version ?? '?'),
      detail.macvlan ? 'macvlan 已加载' : 'macvlan 未加载',
      detail.lxcbr0 ? 'lxcbr0 在' : 'lxcbr0 没起',
    ].filter(Boolean)
  }

  function overviewView() {
    if (selectedContainer) return containerOverview(selectedContainer)
    return h('div', null,
      hostCard(),
      h('div', { 'data-cm-card': '' },
        h('div', { 'data-cm-matrix': '' },
          h(InfoCell, { icon: 'refresh', title: '面板',
            hint: '左侧「容器」——数据每 4 秒刷新一次。' }),
          h(InfoCell, { icon: 'shield', title: '危险操作',
            hint: '删除容器、改网络会先挂起，在本页底部「待确认」里点确认才执行。' }),
          h(InfoCell, { icon: 'wrench', title: 'AI',
            hint: 'AI 有 20 个工具，能读、能建、能改名、能提交镜像，但确认按钮只在人手里。' }))),
      h('div', { 'data-cm-card': '' },
        h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, '节点'),
        h('div', { 'data-cm-nodes': '' },
          nodes.map(node => h('div', { key: node.id, 'data-cm-nodecard': '' },
            h('div', { 'data-cm-nodehead': '' },
              h(Dot, { tone: node.available ? 'on' : 'off' }),
              h('strong', null, node.label),
              h('span', { 'data-cm-dim': '' }, node.kind + ' / ' + node.transport)),
            node.available
              ? h('div', { 'data-cm-tech': '' },
                techBadges(node).map((badge, index) => h('span', { key: index, 'data-cm-tip': '' }, badge)))
              : h('div', { 'data-cm-nodehint': '' }, node.reason || '不可用',
                node.hintText ? h('div', { 'data-cm-mono': '' }, node.hintText) : null))))),
    )
  }

  /**
   * 容器概览。
   *
   * 这一屏要一秒内答出三件事：在不在跑、占多少内存、跑了多久。
   * 所以顺序是「状态头 → 两个数字块 → 身份折叠 → 网络端口 → 操作」，
   * 而不是把七个语义完全不同的按钮和身份信息挤在一张卡里。
   */
  function containerOverview(container) {
    const node = nodes.find(item => item.id === container.nodeId)
    const liveOne = liveByNode.get(container.nodeId) || null
    const usage = liveOne && liveOne.byName ? liveOne.byName.get(container.name) : null
    const tone = containerTone(container)
    const exitHint = exitCodeHint(container.exitCode)
    const exitShort = exitCodeShort(container.exitCode)
    const trend = trendOf(CPU_HISTORY.get(container.nodeId + '/' + container.name))
    const isPodman = container.runtime === 'podman'

    // 运行时长：拿不到 startedAt 就空着，不编。
    let uptime = ''
    if (container.state === 'running' && container.startedAt) {
      const began = new Date(container.startedAt).getTime()
      if (Number.isFinite(began) && began > 0) {
        const seconds = Math.max(0, Math.floor((Date.now() - began) / 1000))
        uptime = formatUptime(seconds)
      }
    }

    const heroLine = [
      usage ? usage.cpuPercent.toFixed(1) + '% CPU' : '',
      usage ? sizeText(usage.memUsed) + ' / ' + sizeText(usage.memLimit) : '',
      uptime ? '已运行 ' + uptime : '',
    ].filter(Boolean).join('  ·  ')

    // ── 1. 状态头 ──
    const hero = h('div', { 'data-cm-card': '', 'data-cm-hero': '' },
      h('div', { 'data-cm-heroline': '' },
        h(Dot, { tone }),
        h('span', { 'data-cm-statelabel': '', 'data-tone': tone }, stateLabel(container.state)),
        // 退出码非 0 就直接摆在状态旁边：137 是 OOM，139 是段错误，
        // 这个数字比「异常退出」四个字有用得多。
        tone === 'bad' && container.exitCode !== null && container.exitCode !== undefined && Number(container.exitCode) !== 0
          ? h('span', { 'data-cm-exitbad': '', title: exitHint || '退出码 ' + container.exitCode },
            'code ' + container.exitCode,
            exitShort ? h('i', { 'data-cm-exitshort': '' }, exitShort) : null)
          : null,
        h('strong', { 'data-cm-heroname': '' }, container.name),
        h('div', { 'data-cm-grow': '' }),
        node ? h('span', { 'data-cm-dim': '' }, node.label) : null),
      heroLine ? h('div', { 'data-cm-herosub': '' }, heroLine) : null)

    // ── 2. CPU / 内存 / 进程 三块并排 ──
    // 内存块是这一屏的主角：数字看不清「离爆还有多远」，水位线能。
    // 上限为 0（不限）时不画水位线，也不编百分比 —— 那根条没有分母。
    const memLimited = usage && Number(usage.memLimit) > 0
    const numbers = usage
      ? h('div', { 'data-cm-numbers': '' },
        h(DataTile, {
          icon: 'activity',
          label: 'CPU',
          value: usage.cpuPercent.toFixed(1),
          unit: '%',
          trail: trend
            ? h('span', { 'data-cm-trend': '', 'data-dir': trend.dir, title: trend.title }, trend.text)
            : null,
          sub: usage.cpuTime ? '累计 ' + usage.cpuTime : '—',
        }),
        h(DataTile, {
          icon: 'cpu',
          label: '内存',
          value: sizeText(usage.memUsed),
          sub: memLimited
            ? '上限 ' + sizeText(usage.memLimit) + ' · ' + usage.memPercent.toFixed(1) + '%'
            : '未设上限',
          extra: memLimited ? h(Meter, { percent: usage.memPercent, tall: true }) : null,
        }),
        h(DataTile, {
          icon: 'boxes',
          label: '进程',
          value: String(usage.pids || 0),
          sub: usage.netIo ? 'IO ' + usage.netIo : '—',
        }))
      : null

    // ── 2.5 健康检查：有健康检查才画这张卡 ──
    // 连续失败次数比一个红色徽章有用：3 次失败和 300 次失败不是一个事故。
    const health = container.health || null
    const healthCard = !health
      ? null
      : h('div', { 'data-cm-card': '' },
        h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } },
          '健康检查',
          h('span', { 'data-cm-health': '', 'data-tone': health.status || 'unknown' },
            health.status === 'healthy' ? '正常'
              : health.status === 'unhealthy' ? '失败'
                : health.status === 'starting' ? '检查中' : '未知'),
          health.failingStreak > 0
            ? h('span', {
              'data-cm-dim': '',
              style: { marginLeft: 'var(--cm-s2)', fontWeight: '400' },
            }, '连续失败 ' + health.failingStreak + ' 次')
            : null),
        (health.log || []).length === 0
          ? h('div', { 'data-cm-dim': '' }, '还没有检查记录（容器刚起来时正常）。')
          : h('div', { 'data-cm-healthlog': '' },
            ...(health.log || []).slice(-6).reverse().map((entry, index) => h('div', {
              key: index,
              'data-cm-healthrow': '',
              'data-tone': Number(entry.exitCode) === 0 ? 'ok' : 'bad',
            },
            h('span', { 'data-cm-mono': '' }, entry.exitCode == null ? '—' : 'exit ' + entry.exitCode),
            h('span', {
              'data-cm-healthout': '',
              title: entry.output || '',
            }, entry.output || '（没有输出）')))))

    // ── 3. 身份：属于「要查」不是「要看」，折起来 ──
    const nodeLabel = node ? node.label : container.nodeId
    const identity = h('details', { 'data-cm-details': '' },
      h('summary', null, '身份信息'),
      kv([
        ['节点', nodeLabel + '（' + container.runtime + '）'],
        ['ID', container.id],
        ['镜像', container.image],
        ['状态', container.status],
        ['创建', container.createdText || container.created || '—'],
        ['PID', container.pid == null ? '—' : String(container.pid)],
        ['启动于', container.startedAt || '—'],
        ['退出码', container.exitCode == null ? '—' : String(container.exitCode)],
      ]))

    // ── 4. 网络 + 端口 ──
    // 端口改成结构化胶囊：`0.0.0.0:8080->80/tcp` 这种整行字符串扫不动，
    // 拆成「宿主端口 → 容器端口 / 协议」三段之后，一眼就知道服务从哪进来。
    // 常见 web 端口才做成链接：点了能进去的才值得点。
    // 22 / 3306 / 5432 这些放进浏览器只会报错，所以保持纯文本。
    const WEB_PORTS = new Set([80, 443, 3000, 3001, 4000, 5000, 5001, 5601, 7860,
      8000, 8008, 8080, 8081, 8088, 8443, 8888, 9000, 9090, 9091, 9443])
    const networkRows = (Array.isArray(container.networks) ? container.networks : [])
      .map(network => typeof network === 'string' ? { name: network } : network)
      .filter(network => network && network.name)
    // 目标地址：LXC 是桥接容器、有自己的 IP，直接用；
    // Podman rootless 的端口发布在宿主上，容器内 IP 浏览器根本够不到，只能用当前 host。
    const ownIp = networkRows.map(network => network.ip).filter(Boolean)[0] || ''
    const hereHost = typeof window !== 'undefined' && window.location ? window.location.hostname : ''
    const webHost = container.runtime === 'lxc' ? (ownIp || hereHost) : (hereHost || ownIp)
    const portChips = (container.ports || []).map((port, index) => {
      const hostIp = port.hostIp && port.hostIp !== '0.0.0.0' ? port.hostIp : ''
      const hostText = port.hostPort == null ? '随机' : String(port.hostPort)
      const portNo = Number(port.hostPort)
      const linkable = Boolean(webHost) && Number.isFinite(portNo) && WEB_PORTS.has(portNo)
      const scheme = portNo === 443 || portNo === 8443 || portNo === 9443 ? 'https' : 'http'
      const href = linkable ? scheme + '://' + webHost + ':' + portNo : ''
      return h('div', { key: 'p' + index, 'data-cm-portrow': '' },
        hostIp ? h('span', { 'data-cm-portpill': '', 'data-muted': '' }, hostIp) : null,
        linkable
          ? h('a', {
            'data-cm-portpill': '', 'data-cm-portlink': '', href, target: '_blank', rel: 'noreferrer',
            title: '在新标签打开 ' + href,
          }, hostText, h('span', { 'data-cm-portext': '' }, '↗'))
          : h('span', { 'data-cm-portpill': '' }, hostText),
        h('span', { 'data-cm-portarrow': '' }, '→'),
        h('span', { 'data-cm-portpill': '', 'data-muted': '' }, String(port.containerPort)),
        h('span', { 'data-cm-portpill': '', 'data-muted': '' }, String(port.protocol || 'tcp')))
    })

    const portsTable = (container.ports || []).length === 0
      ? null
      : h('div', { style: { marginTop: 'var(--cm-s3)' } },
        h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, '端口'),
        h('div', { 'data-cm-ports': '' }, ...portChips))

    const netCard = h('div', { 'data-cm-card': '' },
      h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, '网络'),
      networkRows.length > 0
        ? h('div', { 'data-cm-kv': '' }, ...networkRows.flatMap((network, index) => [
          h('b', { key: 'n' + index }, network.name),
          h('span', { key: 'v' + index, 'data-cm-mono': '' }, [network.ip, network.mac, network.gateway].filter(Boolean).join('  ') || '—'),
        ]))
        : h('div', { 'data-cm-dim': '' }, '没有网络信息。'),
      container.nics && container.nics.length > 0
        ? h('div', { style: { marginTop: 'var(--cm-s3)' } },
          h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, 'LXC 网卡'),
          h('div', { 'data-cm-mono': '' }, container.nics.map(nic => {
            const parts = [
              nic.type + ' link=' + (nic.link || '—'),
              'mac=' + (nic.hwaddr || '（未固定，每次启动可能变）'),
              'ipv4=' + ((nic.ipv4 && nic.ipv4.address) || 'dhcp'),
            ]
            if (nic.ipv6 && nic.ipv6.address) parts.push('ipv6=' + nic.ipv6.address)
            return parts.join(' ')
          }).join('\n')))
        : null,
      portsTable)

    // ── 5. 操作分三层 ──
    const dailyActions = h('div', null,
      container.state === 'running'
        ? h('button', { 'data-cm-btn': '', disabled: busy, onClick: () => act(container, 'restart') }, '重启')
        : null,
      container.state === 'paused'
        ? h('button', { 'data-cm-btn': '', disabled: busy, onClick: () => act(container, 'unpause') }, '恢复')
        : (container.state === 'running'
          ? h('button', { 'data-cm-btn': '', disabled: busy, onClick: () => act(container, 'pause') }, '暂停')
          : null))

    const minorActions = h('div', null,
      h('button', { 'data-cm-btn': '', disabled: busy, onClick: () => setRenameDraft({ name: container.name, value: container.name }) }, '改名'),
      h('button', { 'data-cm-btn': '', disabled: busy, onClick: () => setCommitDraft({ name: container.name, value: stampName(container.name) }) }, '存成镜像'))

    const dangerActions = h('div', null,
      h('button', { 'data-cm-btn': '', 'data-danger': '', disabled: busy, onClick: () => setConfirmDelete(container.name) }, '删除'))

    const actionsCard = h('div', { 'data-cm-card': '' },
      h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, '操作'),
      h('div', { 'data-cm-actions': '' },
        h('span', { 'data-cm-dim': '', style: { minWidth: '2.6em' } }, '日常'),
        dailyActions),
      h('div', { 'data-cm-actions': '' },
        h('span', { 'data-cm-dim': '', style: { minWidth: '2.6em' } }, '次要'),
        minorActions),
      h('div', { 'data-cm-dangerzone': '' },
        h('span', { 'data-cm-dim': '', style: { minWidth: '2.6em' } }, '危险'),
        dangerActions,
        h('span', { 'data-cm-dim': '' }, '删除不可撤销，数据卷不会自动清')),
      confirmDelete === container.name
        ? h('div', { 'data-cm-warn': '', style: { display: 'flex', gap: 'var(--cm-s2)', alignItems: 'center', flexWrap: 'wrap' } },
          h('span', null, '删除 ' + container.name + ' 不可撤销，数据卷不会自动清。'),
          h('button', {
            'data-cm-btn': '',
            'data-danger': '',
            disabled: busy,
            onClick: () => { setConfirmDelete(null); act(container, 'delete') },
          }, '确认挂起删除'),
          h('button', { 'data-cm-btn': '', disabled: busy, onClick: () => setConfirmDelete(null) }, '算了'))
        : null,
      renameDraft && renameDraft.name === container.name
        ? h('div', { 'data-cm-formrow': '' },
          h('input', {
            'data-cm-input': '',
            value: renameDraft.value,
            placeholder: '新名字',
            onChange: event => setRenameDraft({ name: container.name, value: event.target.value }),
            onKeyDown: event => { if (event.key === 'Enter') doRename(container, renameDraft.value) },
          }),
          h('button', { 'data-cm-btn': '', 'data-primary': '', disabled: busy, onClick: () => doRename(container, renameDraft.value) }, '改名'),
          h('button', { 'data-cm-btn': '', onClick: () => setRenameDraft(null) }, '算了'))
        : null,
      commitDraft && commitDraft.name === container.name
        ? h('div', { 'data-cm-formrow': '' },
          h('input', {
            'data-cm-input': '',
            value: commitDraft.value,
            placeholder: '镜像名，比如 local/名字:日期',
            onChange: event => setCommitDraft({ name: container.name, value: event.target.value }),
            onKeyDown: event => { if (event.key === 'Enter') doCommit(container, commitDraft.value) },
          }),
          h('button', { 'data-cm-btn': '', 'data-primary': '', disabled: busy, onClick: () => doCommit(container, commitDraft.value) }, '提交（会先挂起）'),
          h('button', { 'data-cm-btn': '', onClick: () => setCommitDraft(null) }, '算了'))
        : null)

    return h('div', null,
      hero,
      numbers,
      healthCard,
      identity,
      netCard,
      actionsCard,
      isPodman ? h(LimitsCard, { container, node, busy }) : null,
      node && node.kind === 'lxc' ? h(LxcCloneCard, { container: { nodeId: node.id, name: container.name }, onToast: setToast }) : null,
      h(ContainerMore, { container, node }),
    )
  }
  /* ── 容器网络：Podman 页 / LXC 页各自一份，宿主那套搬到「宿主网络」页 ── */

  /**
   * 一个运行时自己的网络列表。Podman 看 netavark 网络，LXC 看网桥。
   * kind 由调用方给（页面已经分开了），这里只管那个 kind 的节点。
   */
  function containerNetworksView(kind) {
    const pool = nodes.filter(item => item.kind === kind)
    const inPool = id => Boolean(id) && pool.some(item => item.id === id)
    const nodeId = inPool(selected && selected.node) ? selected.node
      : inPool(nodeFilter) ? nodeFilter
        : (pool[0] ? pool[0].id : null)
    const node = nodes.find(item => item.id === nodeId) ?? null
    const list = networks.filter(network => !nodeId || network.nodeId === nodeId)
    const isLxc = kind === 'lxc'
    return h('div', null,
      h('div', { 'data-cm-card': '' },
        h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } },
          node ? `${node.label} 的网络` : '网络'),
        list.length === 0
          ? h('div', { 'data-cm-dim': '' }, isLxc ? '还没有 lxcbr0（在下面点一次「启用 lxcbr0」）。' : '还没有网络。')
          : list.map(network => h('div', { key: network.nodeId + '/' + network.name, style: { padding: '8px 0', borderTop: '1px solid var(--cm-line)' } },
            h('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } },
              h('strong', null, network.name),
              h('span', { 'data-cm-dim': '' }, network.driver),
              h('div', { 'data-cm-grow': '' }),
              network.driver !== 'bridge' || node?.kind === 'podman'
                ? h('button', {
                  'data-cm-btn': '',
                  'data-danger': '',
                  disabled: busy,
                  onClick: () => run(jpost('/networks', { node: network.nodeId, op: 'remove', name: network.name }), '删除已挂起'),
                }, '删除')
                : null),
            h('div', { 'data-cm-dim': '', 'data-cm-mono': '' },
              [network.subnet, network.gateway ? 'gw ' + network.gateway : '', `${(network.containers ?? []).length} 个容器`].filter(Boolean).join('  ')),
            (network.containers ?? []).length > 0
              ? h('div', { 'data-cm-dim': '', 'data-cm-mono': '', style: { marginTop: '2px', fontSize: 'var(--cm-f-xs)' } },
                (network.containers ?? []).map(item => item.name + (item.ips && item.ips.length ? ' ' + item.ips[0] : '')).join(' · '))
              : null,
          ))),
      !isLxc && node
        ? h(NetworkCreateForm, { node, busy, onDone: () => run(load(true), '网络操作已挂起') })
        : null,
      isLxc && node
        ? (() => {
          // 这一页只说 NAT 那一套。其他网桥（br0 之类）是用户在宿主网络页自己搭的，
          // 不在这里出现 —— 要挂过去，去「新建」的网桥下拉里选。
          const nat = lxcBridges.find(item => item.name === 'lxcbr0') || null
          return h('div', { 'data-cm-card': '' },
            h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, 'LXC 的默认网络'),
            h('div', { 'data-cm-dim': '', style: { marginBottom: '8px' } },
              'LXC 默认走 NAT（lxcbr0，10.0.3.0/24）：容器拿内网地址，出网由宿主转发，跟宿主网段隔离。'),
            h('div', { 'data-cm-kv': '' },
              h('b', null, 'lxcbr0'),
              h('span', { 'data-cm-mono': '' }, nat
                ? (nat.address || '10.0.3.1/24') + (nat.state === 'up' ? ' · 已启用' : ' · 未启用')
                : '还没启用')),
            h('div', { 'data-cm-dim': '', style: { marginTop: '12px', lineHeight: '1.7' } },
              h('b', null, '要桥接得自己建桥。'),
              ' 上面这套 NAT 归插件管，能替你建、替你修。想跟宿主同网段，得你先在「宿主网络 → 网卡 → ＋ 新建连接」',
              '里建一块 ', h('code', null, 'bridge'), ' 类型的连接 —— 插件不会替你在宿主上建桥，',
              '也不会把物理网卡插进去（那会断你自己的网）。桥建好之后，新建容器时的网桥下拉里就能选到它。'),
            h('div', { 'data-cm-actions': '', style: { marginTop: '10px' } },
              h('button', {
                'data-cm-btn': '',
                disabled: busy,
                onClick: () => run(jpost('/networks', { node: node.id, op: 'create', name: 'lxcbr0', subnet: '10.0.3.0/24', gateway: '10.0.3.1' }), '已写入 lxc-net 配置并重启（若失败看提示）'),
              }, nat ? '重建 lxcbr0' : '启用 lxcbr0')))
        })()
        : null,
    )
  }

  function logsView() {
    if (!selectedContainer) return h('div', { 'data-cm-empty': '' }, '先在左边选一个容器。')
    return h(LogsPane, { container: selectedContainer })
  }

  function terminalView() {
    if (!selectedContainer) return h('div', { 'data-cm-empty': '' }, '先在左边选一个容器。')
    if (selectedContainer.state !== 'running') {
      return h('div', { 'data-cm-card': '' },
        h('div', { 'data-cm-warn': '' }, '容器没在跑，进不去终端。'),
        h('div', { 'data-cm-hintbox': '' }, '先在「概览」里启动它，再回来开终端。'))
    }
    if (selectedNode && selectedNode.transport === 'ssh') {
      return h('div', { 'data-cm-card': '' },
        h('div', { 'data-cm-warn': '' }, '远端 SSH 节点的终端暂未开放。'),
        h('div', { 'data-cm-hintbox': '' }, '当前终端通道只支持本机 Podman 与 LXC，避免误连本机同名容器。'))
    }
    return h(TerminalPane, {
      key: selectedContainer.nodeId + '/' + selectedContainer.name,
      nodeId: selectedContainer.nodeId,
      name: selectedContainer.name,
    })
  }

  function configView() {
    if (selectedContainer) {
      // Podman 和 LXC 的配置模型完全不同，各用各的页面 —— 之前两边都塞进 ConfigPane，
      // 结果 Podman 容器看到的全是 lxc.net.* 字段，等于没有配置页。
      if (selectedContainer.runtime === 'podman') {
        return h(PodmanConfigPane, { container: selectedContainer })
      }
      return h(LxcConfigShell, { container: selectedContainer, bridges: lxcBridges, onToast: setToast })
    }
    return h('div', { 'data-cm-card': '' },
      h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, '容器台配置'),
      h('pre', { 'data-cm-pre': '' }, JSON.stringify(snap ? snap.config : {}, null, 2)),
      h('div', { 'data-cm-dim': '', style: { marginTop: '6px' } },
        '配置文件在 ~/.dsh-next/container-manager/config.json。确认策略、TTL、日志开关都在那里。'))
  }

  /* ── 待确认抽屉 ── */
  const pendingDrawer = pending.length === 0 ? null : h('div', { 'data-cm-pending': '' },
    h('div', { 'data-cm-phead': '' }, `待确认（${pending.length}）`, h('span', { 'data-cm-dim': '', style: { fontWeight: '400' } }, '危险操作在执行前卡在这里')),
    ...pending.map(item => h('div', { key: item.token, 'data-cm-prow': '' },
      h('div', { 'data-cm-psummary': '' },
        h('div', null, item.summary),
        h('div', { 'data-cm-pexpiry': '' }, `${item.kind} · ${item.node}${item.target ? ' · ' + item.target : ''} · ${expiryText(item.expiresAt)}`),
        planBlock(item.plan)),
      h('button', { 'data-cm-btn': '', 'data-primary': '', disabled: busy, onClick: () => confirmPending(item.token) }, '确认'),
      h('button', { 'data-cm-btn': '', disabled: busy, onClick: () => cancelPending(item.token) }, '取消'))))

  /* ── 任务抽屉 ── */
  const jobRow = job => h('div', { key: job.id, 'data-cm-jrow': '' },
    h('div', { 'data-cm-jmain': '' },
      h('div', { 'data-cm-jlabel': '', title: job.label }, job.label),
      h('div', { 'data-cm-jmeta': '' }, [
        job.kind,
        job.node,
        job.startedAt ? '开始 ' + jobClock(job.startedAt) : '排队中',
        job.status === 'failed' && job.error ? job.error : '',
        job.status === 'running' && job.progress && job.progress.note ? job.progress.note : '',
        job.status !== 'failed' && job.tail && job.tail.length > 0 && job.status !== 'running'
          ? job.tail[job.tail.length - 1] : '',
      ].filter(Boolean).join(' · '))),
    h('span', { 'data-cm-jstate': '', 'data-tone': job.status }, JOB_STATE_TEXT[job.status] || job.status),
    job.status === 'running' || job.status === 'queued'
      ? h('button', { 'data-cm-btn': '', disabled: busy, onClick: () => cancelJob(job.id) }, '取消')
      : job.status === 'failed' || job.status === 'interrupted'
        ? h('button', { 'data-cm-btn': '', disabled: busy, onClick: () => retryJob(job.id) }, '重试')
        : null,
    h('button', {
      'data-cm-btn': '',
      onClick: () => setJobTailId(jobTailId === job.id ? '' : job.id),
    }, jobTailId === job.id ? '收起输出' : '输出'))

  const jobDrawer = !jobsOpen ? null : h('div', { 'data-cm-jobs': '' },
    h('div', { 'data-cm-jhead': '' },
      '任务（' + jobsList.length + '）',
      jobError ? h('span', { 'data-cm-warn': '' }, '读取失败：' + jobError) : null,
      h('span', { 'data-cm-dim': '', style: { fontWeight: '400' } },
        activeJobCount > 0
          ? '长操作在地板上排队，刷新页面不会打断它'
          : '现在没有在跑的任务'),
      h('div', { 'data-cm-grow': '' }),
      h('button', { 'data-cm-btn': '', onClick: () => setJobsOpen(false) }, '收起')),
    jobsList.length === 0
      ? h('div', { 'data-cm-empty': '' }, '还没有任务。克隆、快照、导出、提交镜像这类会跑几分钟的操作都会落到这里。')
      : null,
    ...jobsList.slice(0, 12).map(jobRow),
    jobTailId && jobsList.some(job => job.id === jobTailId)
      ? h('pre', { key: 'tail', 'data-cm-pre': '', 'data-cm-jtail': '' },
        (jobsList.find(job => job.id === jobTailId).tail || []).join('\n') || '（还没有输出）')
      : null)

  const toastView = toast
    ? h('div', { 'data-cm-toast': '', role: toast && toast.bad ? 'alert' : 'status', 'aria-live': 'polite', ...(toast && toast.bad ? { 'data-bad': '' } : {}) }, toast && toast.text ? t(toast.text) : t(String(toast)))
    : null

  const podmanNode = nodes.find(item => item.kind === 'podman') || null
  const podmanNodeId = podmanNode ? podmanNode.id : liveNodeId
  // LXC 页的镜像与存储都挂在 LXC 节点上，单独取一个。
  const lxcNode = nodes.find(item => item.kind === 'lxc') || null
  const lxcNodeId = lxcNode ? lxcNode.id : null

  const projectsView = h(ProjectsPane, {
    key: 'projects',
    onPending: () => { load(false) },
    onOpenContainer: (nodeId, ref) => {
      setView('podman')
      setPodmanTab('containers')
      setSelected({ node: nodeId, ref })
      setTab('overview')
    },
  })


  // 每页自己的一排子 tab：Podman / LXC / 宿主网络有子页；监控、体检、活动是单页。
  const pageTabs = (view === 'capability' || view === 'monitor') ? [] : view === 'lxc' ? LXC_TABS : view === 'host' ? HOST_TABS : PODMAN_TABS
  const pageTab = view === 'capability' ? 'report' : view === 'monitor' ? 'overview' : view === 'lxc' ? lxcTab : view === 'host' ? hostTab : podmanTab
  const setPageTab = view === 'lxc' ? setLxcTab : view === 'host' ? setHostTab : setPodmanTab

  function subTabBar() {
    if (view === 'activity' || view === 'capability' || view === 'monitor') return null
    return h('div', { 'data-cm-tabs': '', 'data-cm-subtabs': '' },
      ...pageTabs.map(entry => h('button', {
        key: entry[0],
        'data-cm-tab': '',
        ...(pageTab === entry[0] ? { 'data-on': '' } : {}),
        onClick: () => setPageTab(entry[0]),
      }, entry[1])))
  }

  // 容器那两格是「左列表 + 右详情」，其余都是单页。
  const listPage = (view === 'podman' || view === 'lxc') && pageTab === 'containers'

  let bodyPane = null
  if (view === 'podman') {
    if (pageTab === 'projects') bodyPane = projectsView
    else if (pageTab === 'images') bodyPane = h(ImagesPane, { nodeId: podmanNodeId, onToast: setToast, onPending: () => { load(false) } })
    else if (pageTab === 'volumes') bodyPane = h(VolumesPane, { nodeId: podmanNodeId, onToast: setToast, onPending: () => { load(false) } })
    else if (pageTab === 'networks') bodyPane = containerNetworksView('podman')
    else if (pageTab === 'pods') bodyPane = h(PodsPane, { nodeId: podmanNodeId, onToast: setToast, onPending: () => { load(false) } })
    else if (pageTab === 'secrets') bodyPane = h(SecretsPane, { nodeId: podmanNodeId, onToast: setToast })
    else if (pageTab === 'quadlet') bodyPane = h(QuadletPane, { nodeId: podmanNodeId, onToast: setToast })
  } else if (view === 'lxc') {
    if (pageTab === 'images') bodyPane = h(LxcImagesPane, { nodeId: lxcNodeId, onToast: setToast, onPending: () => { load(false) } })
    else if (pageTab === 'networks') bodyPane = containerNetworksView('lxc')
    else if (pageTab === 'storage') bodyPane = h(LxcStoragePane, { nodeId: lxcNodeId, onToast: setToast })
    else if (pageTab === 'backup') {
      bodyPane = h(LxcBackupPane, {
        nodeId: lxcNodeId,
        containers: containers.filter(container => container.nodeId === lxcNodeId),
        onToast: setToast,
        onPending: () => { load(false) },
      })
    }
  } else if (view === 'monitor') {
    bodyPane = h(SystemMonitorPane, {
      nodes,
      workloads: containers,
      liveByNode,
      hostHistory,
      hostMinutes,
      onChangeMinutes: setHostMinutes,
      onOpenWorkload: (nodeId, ref, kind) => {
        setView(kind === 'lxc' ? 'lxc' : 'podman')
        if (kind === 'lxc') setLxcTab('containers')
        else setPodmanTab('containers')
        setSelected({ node: nodeId, ref })
        setTab('overview')
      },
      onOpenHostNet: (subTab) => {
        setView('host')
        setHostTab(subTab || 'interfaces')
      },
      onToast: setToast,
    })
  } else if (view === 'capability') {
    bodyPane = h(CapabilityPane, { nodes, onToast: setToast })
  } else if (view === 'host') {
    bodyPane = pageTab === 'interfaces' ? h(HostInterfacesView, { hostNet, busy, run, editing: netEditing, onEdit: setNetEditing })
      : pageTab === 'routes' ? h(HostRoutesView, { hostNet })
      : pageTab === 'dns' ? h(HostDnsView, { hostNet, busy, run })
      : pageTab === 'firewall' ? h(FirewallPane, { onToast: setToast })
      : h(DiagnosePane, {})
  } else {
    bodyPane = h(ActivityPane, {})
  }

  // 每页都是「子 tab 条 + 正文」竖着叠，只有正文里怎么排不一样：
  // 容器那格是左列表右详情，其余是单页。
  let content = null
  if (listPage) {
    content = h('div', { key: 'list-' + view, 'data-cm-stack': '' },
      h('div', { 'data-cm-subbar': '' }, subTabBar()),
      h('div', { 'data-cm-body': '' }, list, detail))
  } else {
    content = h('div', { key: view + '-' + pageTab, 'data-cm-stack': '' },
      h('div', { 'data-cm-subbar': '' }, subTabBar()),
      h('div', { 'data-cm-detail': '' },
        h('div', { 'data-cm-dbody': '' }, h(PaneBoundary, { key: pageTab, label: pageTab }, bodyPane))))
  }

  return h(PaneBoundary, { label: '容器台' },
    h('div', { 'data-cm-page': '' },
      top,
      content,
      toastView,
      jobDrawer,
      pendingDrawer,
    ))
}

/** 待确认的预演清单：读不到就是一条 warn，绝不假装「一切正常」。 */
