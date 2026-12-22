import React from 'react'
import { h, jget, jpost } from './runtime.js'
import { sizeText, jobClock, linesOf, draftFromConnection, patchFromDraft, downloadText, copyText } from './format.js'
import { Dot, Glyph, field } from './ui.js'

export function ConnectionEditor({ name, busy, run, onClose }) {
  const [state, setState] = React.useState({ loading: true, error: null, data: null })
  const [draft, setDraft] = React.useState(null)

  React.useEffect(() => {
    let cancelled = false
    setState({ loading: true, error: null, data: null })
    jget('/net/connections/' + encodeURIComponent(name) + '/full')
      .then(data => {
        if (cancelled) return
        setState({ loading: false, error: null, data })
        setDraft(draftFromConnection(data))
      })
      .catch(e => {
        if (cancelled) return
        setState({ loading: false, error: e && e.message ? e.message : String(e), data: null })
      })
    return () => { cancelled = true }
  }, [name])

  if (state.loading) return h('div', { 'data-cm-card': '' }, h('div', { 'data-cm-dim': '' }, '读连接配置中…'))
  if (state.error) {
    return h('div', { 'data-cm-card': '' },
      h('div', { 'data-cm-warn': '' }, state.error),
      h('button', { 'data-cm-btn': '', style: { marginTop: '8px' }, onClick: onClose }, '返回'))
  }
  const data = state.data
  const set = key => e => setDraft(Object.assign({}, draft, { [key]: e.target.value }))
  const check = key => e => setDraft(Object.assign({}, draft, { [key]: e.target.checked }))

  const save = () => {
    const patch = patchFromDraft(draft, data)
    run(jpost('/net/connections/' + encodeURIComponent(name), { patch }), '改动已挂起，去待确认里点一下')
  }

  return h('div', { 'data-cm-card': '' },
    h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } },
      '编辑 ' + data.name,
      h('span', { 'data-cm-dim': '', style: { marginLeft: '8px', fontWeight: '400' } }, data.type)),
    data.readOnly ? h('div', { 'data-cm-warn': '', style: { marginBottom: '8px' } }, '这条连接是只读的，改不动。') : null,

    h('div', { 'data-cm-sec': '' }, '通用'),
    h('div', { 'data-cm-formrow': '' },
      field('连接名', h('input', { 'data-cm-input': '', value: data.name, disabled: true })),
      field('接口', h('input', { 'data-cm-input': '', value: data.interfaceName, disabled: true })),
      field('优先级', h('input', { 'data-cm-input': '', type: 'number', value: draft.autoconnectPriority, onChange: set('autoconnectPriority') })),
      field('防火墙 zone', h('input', { 'data-cm-input': '', value: draft.zone, placeholder: '例如 public', onChange: set('zone') }))),
    h('label', { 'data-cm-check': '' },
      h('input', { type: 'checkbox', checked: draft.autoconnect, onChange: check('autoconnect') }),
      '开机自动连接'),

    h('div', { 'data-cm-sec': '' }, 'IPv4'),
    h('div', { 'data-cm-formrow': '' },
      field('方式', h('select', { 'data-cm-input': '', value: draft.method, onChange: set('method') },
        ...[['auto', '自动（DHCP）'], ['manual', '手动'], ['disabled', '关掉 IPv4'], ['ignore', '不管 IPv4']]
          .map(pair => h('option', { key: pair[0], value: pair[0] }, pair[1])))),
      field('网关', h('input', { 'data-cm-input': '', value: draft.gateway, placeholder: '留空 = 不设', onChange: set('gateway') }))),
    field('地址（每行一个，带前缀）', h('textarea', {
      'data-cm-input': '',
      rows: 2,
      value: draft.addresses,
      placeholder: '192.168.1.10/24',
      onChange: set('addresses'),
    })),
    field('DNS（空格或逗号分隔）', h('input', { 'data-cm-input': '', value: draft.dns, placeholder: '203.0.113.53 1.1.1.1', onChange: set('dns') })),
    field('搜索域', h('input', { 'data-cm-input': '', value: draft.dnsSearch, placeholder: 'lan example.com', onChange: set('dnsSearch') })),
    field('静态路由（每行：目的 网关 metric）', h('textarea', {
      'data-cm-input': '',
      rows: 2,
      value: draft.routes,
      placeholder: '10.0.0.0/8 10.1.1.1 50',
      onChange: set('routes'),
    })),
    h('label', { 'data-cm-check': '' },
      h('input', { type: 'checkbox', checked: draft.neverDefault, onChange: check('neverDefault') }),
      '不要把这条当默认路由'),

    h('div', { 'data-cm-sec': '' }, 'IPv6'),
    h('div', { 'data-cm-formrow': '' },
      field('方式', h('select', { 'data-cm-input': '', value: draft.ipv6Method, onChange: set('ipv6Method') },
        ...[['auto', '自动'], ['manual', '手动'], ['disabled', '关掉 IPv6'], ['ignore', '不管 IPv6']]
          .map(pair => h('option', { key: pair[0], value: pair[0] }, pair[1])))),
      field('网关', h('input', { 'data-cm-input': '', value: draft.ipv6Gateway, onChange: set('ipv6Gateway') }))),
    field('地址（每行一个，带前缀）', h('textarea', {
      'data-cm-input': '',
      rows: 2,
      value: draft.ipv6Addresses,
      placeholder: 'fd00::10/64',
      onChange: set('ipv6Addresses'),
    })),
    field('DNS', h('input', { 'data-cm-input': '', value: draft.ipv6Dns, placeholder: '2400:3200::1', onChange: set('ipv6Dns') })),

    data.type === '802-3-ethernet'
      ? h('div', null,
        h('div', { 'data-cm-sec': '' }, '以太网'),
        h('div', { 'data-cm-formrow': '' },
          field('MTU（留空 = 自动）', h('input', { 'data-cm-input': '', type: 'number', value: draft.mtu, placeholder: '1500', onChange: set('mtu') })),
          field('克隆 MAC', h('input', { 'data-cm-input': '', value: draft.clonedMac, placeholder: '留空 = 用真 MAC', onChange: set('clonedMac') }))))
      : null,

    data.type === 'bridge'
      ? h('div', null,
        h('div', { 'data-cm-sec': '' }, '网桥'),
        h('label', { 'data-cm-check': '' },
          h('input', { type: 'checkbox', checked: draft.bridgeStp, onChange: check('bridgeStp') }),
          '开启 STP'),
        h('div', { 'data-cm-formrow': '' },
          field('优先级（越小越优先）', h('input', { 'data-cm-input': '', type: 'number', value: draft.bridgePriority, placeholder: '32768', onChange: set('bridgePriority') })),
          field('转发延迟（秒）', h('input', { 'data-cm-input': '', type: 'number', value: draft.bridgeForwardDelay, placeholder: '15', onChange: set('bridgeForwardDelay') }))))
      : null,

    data.type === 'bond'
      ? h('div', null,
        h('div', { 'data-cm-sec': '' }, '链路聚合'),
        h('div', { 'data-cm-formrow': '' },
          field('模式', h('select', { 'data-cm-input': '', value: draft.bondMode, onChange: set('bondMode') },
            ...[['active-backup', 'active-backup（主备）'], ['balance-rr', 'balance-rr（轮询）'],
              ['balance-xor', 'balance-xor'], ['802.3ad', '802.3ad（LACP）'], ['broadcast', 'broadcast']]
              .map(pair => h('option', { key: pair[0], value: pair[0] }, pair[1])))),
          field('miimon（毫秒）', h('input', { 'data-cm-input': '', type: 'number', value: draft.bondMiimon, placeholder: '100', onChange: set('bondMiimon') }))))
      : null,

    data.type === 'vlan'
      ? h('div', null,
        h('div', { 'data-cm-sec': '' }, 'VLAN'),
        h('div', { 'data-cm-dim': '', style: { fontSize: 'var(--cm-f-xs)' } },
          'VLAN id ' + (data.vlan.id || '—') + '，挂载在 ' + (data.vlan.parent || '—') + ' 上。改这两项要删了重建。'))
      : null,

    data.type === 'wireguard'
      ? h('div', null,
        h('div', { 'data-cm-sec': '' }, 'WireGuard'),
        h('div', { 'data-cm-formrow': '' },
          field('监听端口', h('input', { 'data-cm-input': '', type: 'number', value: draft.wgPort, onChange: set('wgPort') })),
          field('私钥', h('input', { 'data-cm-input': '', value: data.wireguard.privateKey || '', disabled: true }))),
        h('div', { 'data-cm-dim': '', style: { fontSize: 'var(--cm-f-xs)', marginBottom: '6px' } },
          data.wireguard.peerError
            ? '对端读不到：' + data.wireguard.peerError
            : '对端 ' + (data.wireguard.peers || []).length + ' 个'),
        ...(data.wireguard.peers || []).map(peer => h('div', { key: peer.publicKey, 'data-cm-netrow': '' },
          h('div', { 'data-cm-mono': '', style: { fontSize: 'var(--cm-f-xs)' } }, peer.publicKey.slice(0, 20) + '…'),
          h('div', { 'data-cm-dim': '', 'data-cm-mono': '', style: { fontSize: 'var(--cm-f-xs)' } },
            (peer.endpoint || '无 endpoint') + ' · 允许 ' + (peer.allowedIps || []).join(', ') +
            ' · 收 ' + sizeText(peer.rxBytes) + ' 发 ' + sizeText(peer.txBytes) +
            (peer.latestHandshake ? ' · ' + new Date(peer.latestHandshake * 1000).toLocaleString() : ' · 还没握过手')))))
      : null,

    h('div', { 'data-cm-formrow': '', style: { marginTop: '12px' } },
      h('button', { 'data-cm-btn': '', 'data-primary': '', disabled: busy, onClick: save }, '保存（会挂起）'),
      h('button', { 'data-cm-btn': '', onClick: onClose }, '收起'),
      h('button', {
        'data-cm-btn': '',
        'data-danger': '',
        disabled: busy,
        onClick: () => run(
          jpost('/net/connections/' + encodeURIComponent(name) + '/delete', {}),
          '删除已挂起，去待确认里点一下'),
      }, '删除连接')))
}

export function HostInterfacesView({ hostNet, busy, run, editing, onEdit }) {
  const [openIf, setOpenIf] = React.useState('')
  // 新建连接的入口原来挂在旧的混合「网络」页上，分页之后挪到这里。
  const [netCreating, setNetCreating] = React.useState(false)
  const data = hostNet.data
  const rateRef = React.useRef(null)
  const [rates, setRates] = React.useState({})

  // 收发字节是累计值，两次采样一减再除时间才是速率。
  React.useEffect(() => {
    if (!data || !data.ok || !Array.isArray(data.interfaces)) return
    const now = Date.now()
    const prev = rateRef.current
    if (prev && now > prev.at) {
      const seconds = (now - prev.at) / 1000
      const next = {}
      for (const item of data.interfaces) {
        const before = prev.stats[item.name]
        if (!before) continue
        next[item.name] = {
          rx: Math.max(0, (item.stats.rxBytes - before.rx) / seconds),
          tx: Math.max(0, (item.stats.txBytes - before.tx) / seconds),
        }
      }
      setRates(next)
    }
    const snapshot = {}
    for (const item of data.interfaces) {
      snapshot[item.name] = { rx: item.stats.rxBytes, tx: item.stats.txBytes }
    }
    rateRef.current = { at: now, stats: snapshot }
  }, [data])

  if (!data || !data.ok) {
    return h('div', { 'data-cm-card': '' },
      h('div', { 'data-cm-warn': '' }, hostNet.problem ? '读不到宿主网络：' + hostNet.problem : '读取中…'))
  }
  const neighbors = data.neighbors || []
  const toggleIf = name => setOpenIf(openIf === name ? '' : name)

  return h('div', null,
    h('div', { 'data-cm-formrow': '', style: { marginBottom: '10px' } },
      h('button', {
        'data-cm-btn': '',
        ...(netCreating ? {} : { 'data-primary': '' }),
        onClick: () => setNetCreating(!netCreating),
      }, netCreating ? '收起' : '＋ 新建连接')),
    netCreating ? h(ConnectionCreateForm, { busy, run, onClose: () => setNetCreating(false) }) : null,
    h('div', { 'data-cm-card': '' },
      h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, '宿主网卡（' + data.interfaces.length + '）'),
      h('div', { 'data-cm-dim': '', style: { marginBottom: '4px', fontSize: 'var(--cm-f-xs)' } },
        '点一行展开邻居表。速率与驱动来自 /sys。'),
      ...data.interfaces.map(item => {
        const open = openIf === item.name
        const mine = neighbors.filter(entry => entry.device === item.name)
        return h('div', { key: item.name, 'data-cm-netrow': '' },
          h('div', {
            style: { display: 'flex', gap: '8px', alignItems: 'center', cursor: 'pointer' },
            onClick: () => toggleIf(item.name),
          },
            h(Dot, { tone: item.state === 'up' ? 'on' : 'off' }),
            h('strong', null, item.name),
            h('span', { 'data-cm-dim': '' }, item.type + (item.driver ? ' · ' + item.driver : '')),
            h('div', { 'data-cm-grow': '' }),
            item.speed ? h('span', { 'data-cm-dim': '', 'data-cm-mono': '' }, item.speed + ' Mb/s') : null,
            rates[item.name]
              ? h('span', { 'data-cm-mono': '', style: { fontSize: 'var(--cm-f-xs)', color: 'var(--cm-accent)' } },
                sizeText(rates[item.name].rx) + '/s ↓ ' + sizeText(rates[item.name].tx) + '/s ↑')
              : null,
            h('span', { 'data-cm-dim': '', 'data-cm-mono': '' },
              sizeText(item.stats.rxBytes) + ' ↓ / ' + sizeText(item.stats.txBytes) + ' ↑'),
            h('span', { 'data-cm-dim': '' }, open ? '−' : '+')),
          h('div', { 'data-cm-mono': '', style: { fontSize: 'var(--cm-f-sm)', marginTop: '2px' } },
            (item.addresses || []).filter(entry => entry.family === 'inet').map(entry => entry.address + '/' + entry.prefix).join('  ') || '没有 IPv4'),
          h('div', { 'data-cm-dim': '', 'data-cm-mono': '', style: { fontSize: 'var(--cm-f-xs)', marginTop: '1px' } },
            'MTU ' + item.mtu + ' · MAC ' + item.mac),
          open
            ? h('div', { style: { marginTop: '6px' } },
              h('div', { 'data-cm-dim': '', style: { fontSize: 'var(--cm-f-xs)', marginBottom: '2px' } },
                mine.length ? '邻居 ' + mine.length + ' 条' : '还没有邻居记录'),
              ...mine.slice(0, 15).map(entry => h('div', {
                key: entry.address,
                'data-cm-mono': '',
                style: { fontSize: 'var(--cm-f-xs)', color: 'var(--cm-text-dim)' },
              }, entry.address + '  ' + (entry.mac || '—') + '  ' + entry.state)))
            : null)
      })),

    h('div', { 'data-cm-card': '' },
      h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, 'NetworkManager 连接'),
      h('div', { 'data-cm-dim': '', style: { marginBottom: '6px', fontSize: 'var(--cm-f-xs)' } },
        '点「编辑」改配置。启停、删除、新建都会先挂起，等你在待确认里点。'),
      ...(data.connections || []).map(conn => h('div', { key: conn.name, 'data-cm-netrow': '' },
        h('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } },
          h(Dot, { tone: conn.state === 'activated' ? 'on' : 'off' }),
          h('strong', null, conn.name),
          h('span', { 'data-cm-dim': '' }, conn.type + (conn.device ? ' / ' + conn.device : '')),
          h('div', { 'data-cm-grow': '' }),
          h('span', { 'data-cm-dim': '', 'data-cm-mono': '' }, conn.state)),
        h('div', { 'data-cm-formrow': '', style: { marginTop: '4px' } },
          h('button', {
            'data-cm-btn': '',
            onClick: () => onEdit(editing === conn.name ? '' : conn.name),
          }, editing === conn.name ? '收起' : '编辑'),
          conn.device
            ? h('button', {
              'data-cm-btn': '',
              disabled: busy,
              onClick: () => run(
                jpost('/net/connections/' + encodeURIComponent(conn.name) + '/state', { up: conn.state !== 'activated' }),
                (conn.state === 'activated' ? '停用' : '启用') + '已挂起，去待确认里点一下'),
            }, conn.state === 'activated' ? '停用' : '启用')
            : null)))),

    editing ? h(ConnectionEditor, { name: editing, busy, run, onClose: () => onEdit('') }) : null)
}
export const CONNECTION_TYPE_CHOICES = [
  ['bridge', '网桥'],
  ['bond', '链路聚合'],
  ['vlan', 'VLAN'],
  ['wireguard', 'WireGuard'],
  ['ethernet', '以太网'],
  ['macvlan', 'macvlan'],
  ['dummy', '虚拟接口（dummy）'],
]
export function ConnectionCreateForm({ busy, run, onClose }) {
  const [type, setType] = React.useState('bridge')
  const [name, setName] = React.useState('')
  const [ifname, setIfname] = React.useState('')
  const [parent, setParent] = React.useState('')
  const [vlanId, setVlanId] = React.useState('10')
  const [method, setMethod] = React.useState('manual')
  const [addresses, setAddresses] = React.useState('')
  const [gateway, setGateway] = React.useState('')
  const [dns, setDns] = React.useState('')

  const needIfname = type === 'ethernet' || type === 'bridge' || type === 'bond' || type === 'wireguard'
  const needParent = type === 'vlan' || type === 'macvlan'
  const canSubmit = name.trim().length > 0 && !busy

  const submit = () => {
    const spec = { type, name: name.trim() }
    if (needIfname) spec.interfaceName = ifname.trim() || name.trim()
    if (needParent) spec.parent = parent.trim()
    if (type === 'vlan') spec.vlanId = Number(vlanId) || 0
    spec.patch = {
      method,
      addresses: linesOf(addresses),
      gateway: gateway.trim(),
      dns: linesOf(dns.replace(/,/g, ' ')).join(' ').split(/\s+/).filter(Boolean),
    }
    run(jpost('/net/connections/create', spec), '新建已挂起，去待确认里点一下')
  }

  return h('div', { 'data-cm-card': '' },
    h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, '新建连接'),
    h('div', { 'data-cm-dim': '', style: { marginBottom: '8px', fontSize: 'var(--cm-f-xs)' } },
      '建完会立刻激活。team 需要 teamd，这台机没有，所以不在列表里。'),
    h('div', { 'data-cm-formrow': '' },
      field('类型', h('select', { 'data-cm-input': '', value: type, onChange: e => setType(e.target.value) },
        ...CONNECTION_TYPE_CHOICES.map(pair => h('option', { key: pair[0], value: pair[0] }, pair[1])))),
      field('连接名', h('input', { 'data-cm-input': '', value: name, placeholder: '例如 br-lab', onChange: e => setName(e.target.value) }))),
    needIfname
      ? field('接口名（留空 = 用连接名）', h('input', { 'data-cm-input': '', value: ifname, placeholder: name || 'br-lab', onChange: e => setIfname(e.target.value) }))
      : null,
    needParent
      ? h('div', { 'data-cm-formrow': '' },
        field('挂在哪块网卡上', h('input', { 'data-cm-input': '', value: parent, placeholder: 'enp125s0f0', onChange: e => setParent(e.target.value) })),
        type === 'vlan'
          ? field('VLAN id', h('input', { 'data-cm-input': '', type: 'number', value: vlanId, onChange: e => setVlanId(e.target.value) }))
          : null)
      : null,
    h('div', { 'data-cm-formrow': '' },
      field('IPv4 方式', h('select', { 'data-cm-input': '', value: method, onChange: e => setMethod(e.target.value) },
        ...[['manual', '手动'], ['auto', '自动（DHCP）'], ['disabled', '关掉'], ['ignore', '不管']]
          .map(pair => h('option', { key: pair[0], value: pair[0] }, pair[1])))),
      field('网关', h('input', { 'data-cm-input': '', value: gateway, placeholder: '留空 = 不设', onChange: e => setGateway(e.target.value) }))),
    field('地址（每行一个，带前缀）', h('textarea', {
      'data-cm-input': '',
      rows: 2,
      value: addresses,
      placeholder: '10.99.0.1/24',
      onChange: e => setAddresses(e.target.value),
    })),
    field('DNS', h('input', { 'data-cm-input': '', value: dns, placeholder: '留空 = 不设', onChange: e => setDns(e.target.value) })),
    h('div', { 'data-cm-formrow': '', style: { marginTop: '10px' } },
      h('button', { 'data-cm-btn': '', 'data-primary': '', disabled: !canSubmit, onClick: submit }, '创建（会挂起）'),
      h('button', { 'data-cm-btn': '', onClick: onClose }, '收起')))
}

export function HostRoutesView({ hostNet }) {
  const data = hostNet.data
  if (!data || !data.ok) {
    return h('div', { 'data-cm-card': '' },
      h('div', { 'data-cm-warn': '' }, hostNet.problem ? '读不到宿主网络：' + hostNet.problem : '读取中…'))
  }
  return h('div', { 'data-cm-card': '' },
    h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, '路由表（' + data.routes.length + '）'),
    h('table', { 'data-cm-table': '' },
      h('thead', null, h('tr', null,
        h('th', null, '目标'), h('th', null, '网关'), h('th', null, '网卡'), h('th', null, '来源'), h('th', null, 'metric'))),
      h('tbody', null, ...data.routes.map((route, index) => h('tr', { key: route.destination + '#' + index },
        h('td', { 'data-cm-mono': '' }, route.destination),
        h('td', { 'data-cm-mono': '', 'data-cm-dim': '' }, route.gateway || '—'),
        h('td', { 'data-cm-mono': '' }, route.device || '—'),
        h('td', { 'data-cm-dim': '' }, route.protocol || '—'),
        h('td', { 'data-cm-dim': '' }, route.metric ? String(route.metric) : '—')))))
  )
}

export function ConnectionDnsForm({ connections, busy, run }) {
  const [picked, setPicked] = React.useState('')
  const [dns, setDns] = React.useState('')
  const usable = (connections || []).filter(item => item.device)
  const value = picked || (usable[0] ? usable[0].name : '')
  return h('div', { 'data-cm-card': '' },
    h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, '改某条连接的 DNS'),
    h('div', { 'data-cm-dim': '', style: { marginBottom: '8px', fontSize: 'var(--cm-f-xs)' } },
      '只动 NetworkManager 连接里的 ipv4.dns。改完那条连接要重启一次才生效，所以走待确认，主网卡会断一下。'),
    h('div', { 'data-cm-formrow': '' },
      h('select', {
        value,
        onChange: e => setPicked(e.target.value),
        'data-cm-input': '',
        style: { flex: '0 0 210px' },
      }, ...usable.map(item => h('option', { key: item.name, value: item.name }, item.name))),
      h('input', {
        'data-cm-input': '',
        placeholder: '1.1.1.1 8.8.8.8（空格隔开，留空 = 清空）',
        value: dns,
        onChange: e => setDns(e.target.value),
        style: { flex: '1 1 auto' },
      }),
      h('button', {
        'data-cm-btn': '',
        disabled: busy || !value,
        onClick: () => run(
          jpost('/net/connections/' + encodeURIComponent(value), {
            patch: { dns: dns.trim() ? dns.trim().split(/\s+/) : [] },
          }),
          '改 DNS 已挂起，去待确认里点一下'),
      }, '改 DNS')))
}

const NFT_OWNER_LABELS = {
  host: '宿主',
  podman: 'Podman',
  lxc: 'LXC',
  docker: 'Docker',
  tailscale: 'Tailscale',
}

const NFT_HOOK_LABELS = {
  input: '入站',
  forward: '转发',
  output: '出站',
  prerouting: '路由前',
  postrouting: '路由后',
}

function nftOwnerCategory(table) {
  if (!table) return 'host'
  if (table.owner === 'podman' || table.owner === 'lxc' || table.owner === 'docker') return 'container'
  if (table.owner === 'tailscale' || table.managedBy) return 'other'
  return 'host'
}

function nftCategoryRank(table) {
  const cat = nftOwnerCategory(table)
  if (cat === 'host') return 0
  if (cat === 'container') return 1
  return 2
}

function compactManagedBy(raw) {
  const cleaned = String(raw || '').replace(/,\s*do not touch!?$/i, '').trim()
  return cleaned || String(raw || '').trim()
}

function nftVerdictTone(verdict) {
  if (verdict === 'drop' || verdict === 'reject') return 'bad'
  if (verdict === 'dnat' || verdict === 'snat' || verdict === 'masquerade' || verdict === 'redirect' || verdict === 'tproxy') return 'warn'
  if (verdict === 'jump' || verdict === 'goto' || verdict === 'vmap') return 'accent'
  if (verdict === 'accept') return 'on'
  return 'off'
}

function nftTableKey(table) {
  return String(table.family || '') + '/' + String(table.name || '')
}

function filterNftTables(tables, category, query) {
  const needle = String(query || '').trim().toLowerCase()
  const out = []
  for (const table of Array.isArray(tables) ? tables : []) {
    if (category !== 'all' && nftOwnerCategory(table) !== category) continue
    const chains = Array.isArray(table.chains) ? table.chains : []
    const sets = Array.isArray(table.sets) ? table.sets : []
    const flowtables = Array.isArray(table.flowtables) ? table.flowtables : []

    if (!needle) {
      out.push({ ...table, chains, sets, flowtables, matchCount: 0 })
      continue
    }

    const tableMetaHit = (table.family + ' ' + table.name + ' ' + (table.managedBy || '') + ' ' + (NFT_OWNER_LABELS[table.owner] || ''))
      .toLowerCase()
      .includes(needle)
    if (tableMetaHit) {
      const visibleRuleCount = chains.reduce((sum, chain) => sum + (Array.isArray(chain.rules) ? chain.rules.length : 0), 0)
      out.push({ ...table, chains, sets, flowtables, matchCount: visibleRuleCount })
      continue
    }

    const matchedChains = []
    let matchCount = 0
    for (const chain of chains) {
      const chainHeader = (chain.name + ' ' + (chain.hook || '') + ' ' + (chain.type || '') + ' ' + (chain.priority || '') + ' ' + (chain.policy || '')).toLowerCase()
      const rules = Array.isArray(chain.rules) ? chain.rules : []
      if (chainHeader.includes(needle)) {
        matchedChains.push(chain)
        matchCount += Math.max(1, rules.length)
        continue
      }
      const matchedRules = rules.filter(rule => (
        (rule.text || '') + ' ' + (rule.verdict || '') + ' ' + (rule.jumpTarget || '') + ' ' + (rule.comment || '')
      ).toLowerCase().includes(needle))
      if (matchedRules.length > 0) {
        matchedChains.push({ ...chain, rules: matchedRules })
        matchCount += matchedRules.length
      }
    }

    const matchedSets = sets.filter(item =>
      (item.name + ' ' + (item.type || '') + ' ' + (item.elements || []).join(' ')).toLowerCase().includes(needle),
    )
    const matchedFlowtables = flowtables.filter(item =>
      (item.name + ' ' + (item.hook || '') + ' ' + (item.devices || []).join(' ')).toLowerCase().includes(needle),
    )
    matchCount += matchedSets.length + matchedFlowtables.length

    if (matchedChains.length > 0 || matchedSets.length > 0 || matchedFlowtables.length > 0) {
      out.push({ ...table, chains: matchedChains, sets: matchedSets, flowtables: matchedFlowtables, matchCount })
    }
  }
  return out.sort((left, right) => {
    const rankDiff = nftCategoryRank(left) - nftCategoryRank(right)
    if (rankDiff !== 0) return rankDiff
    const ruleDiff = (right.ruleCount || 0) - (left.ruleCount || 0)
    return ruleDiff !== 0 ? ruleDiff : nftTableKey(left).localeCompare(nftTableKey(right))
  })
}

/**
 * nftables 只读视图：先答「默认策略是什么 / 有没有在拦」，再按宿主、容器、托管分组展开规则。
 */
export function FirewallView(props) {
  const {
    data,
    loading,
    error,
    category: rawCategory,
    query: rawQuery,
    copied,
    onChangeCategory,
    onChangeQuery,
    onRefresh,
    onCopyRaw,
    onDownloadRaw,
  } = props || {}
  const category = rawCategory || 'all'
  const query = rawQuery || ''
  if (loading && !data) return h('div', { 'data-cm-card': '' }, h('div', { 'data-cm-dim': '' }, '读 nft 规则中…'))
  if (error) {
    return h('div', { 'data-cm-card': '' },
      h('div', { 'data-cm-warn': '' }, error),
      onRefresh ? h('button', { 'data-cm-btn': '', style: { marginTop: 'var(--cm-s2)' }, onClick: onRefresh }, '重试') : null)
  }
  if (!data || !data.ok) {
    return h('div', { 'data-cm-card': '' },
      h('div', { 'data-cm-warn': '' }, (data && data.reason) || '读不到防火墙。'),
      h('div', { 'data-cm-dim': '', style: { marginTop: 'var(--cm-s2)', fontSize: 'var(--cm-f-xs)' } },
        'nft 需要 root。本机 sudo -n 可用时才能读；读不到不代表没有规则。'),
      onRefresh ? h('button', { 'data-cm-btn': '', style: { marginTop: 'var(--cm-s2)' }, onClick: onRefresh }, '重试') : null)
  }

  const ruleset = data.ruleset || null
  const tables = ruleset && Array.isArray(ruleset.tables)
    ? ruleset.tables
    : (Array.isArray(data.tables) ? data.tables.map(item => ({
      family: item.family,
      name: item.name,
      owner: 'host',
      managedBy: item.managedBy || '',
      chains: [],
      sets: [],
      flowtables: [],
      ruleCount: 0,
      chainCountFallback: Number(item.chains) || 0,
    })) : [])
  const summary = (ruleset && ruleset.summary) || {
    tableCount: tables.length,
    chainCount: tables.reduce((sum, item) => sum + (item.chains.length || item.chainCountFallback || 0), 0),
    baseChainCount: 0,
    ruleCount: 0,
    setCount: 0,
    dnatCount: 0,
    hooks: [],
    dropHits: [],
  }

  const countsByCategory = { all: tables.length, host: 0, container: 0, other: 0 }
  for (const table of tables) countsByCategory[nftOwnerCategory(table)] += 1

  const visibleTables = filterNftTables(tables, category, query)
  const searching = Boolean(String(query || '').trim())
  // 只在摘要条展示人最关心的入站/转发/出站策略（其余 hook 仅在 drop 时露面）
  const keyHooks = (Array.isArray(summary.hooks) ? summary.hooks : [])
    .filter(item => item.hook === 'input' || item.hook === 'forward' || item.hook === 'output' || item.hasDropPolicy)
  const dropHits = (Array.isArray(summary.dropHits) ? summary.dropHits : [])
    .filter(hit => category === 'all' || nftOwnerCategory(hit) === category)

  return h('div', { 'data-cm-fw': '' },
    /* ── 1. 摘要、默认策略与检索条 ── */
    h('div', { 'data-cm-card': '' },
      h('div', { 'data-cm-line': '' },
        h(Glyph, { name: 'shield', size: 14 }),
        h('strong', null, '防火墙'),
        h('span', { 'data-cm-dim': '' },
          'nftables 只读 · ' + summary.tableCount + ' 张表 · ' + summary.ruleCount + ' 条规则'
            + (summary.dnatCount > 0 ? ' · ' + summary.dnatCount + ' 条 NAT' : '')),
        h('div', { 'data-cm-grow': '' }),
        data.at ? h('span', { 'data-cm-hint': '', 'data-cm-mono': '' }, jobClock(data.at)) : null,
        onRefresh
          ? h('button', { 'data-cm-btn': '', 'data-cm-compact': '', disabled: loading, onClick: onRefresh }, loading ? '读取中…' : '刷新')
          : null,
        data.raw && onCopyRaw
          ? h('button', { 'data-cm-btn': '', 'data-cm-compact': '', onClick: onCopyRaw }, copied ? '已复制' : '复制')
          : null,
        data.raw && onDownloadRaw
          ? h('button', { 'data-cm-btn': '', 'data-cm-compact': '', onClick: onDownloadRaw }, '下载 .nft')
          : null),

      keyHooks.length > 0
        ? h('div', { 'data-cm-fw-policies': '' },
          ...keyHooks.map(item => h('span', {
            key: item.hook,
            'data-cm-fw-policy': '',
            'data-tone': item.hasDropPolicy ? 'warn' : 'on',
            title: item.chains.map(c => c.family + '/' + c.table + ' (' + c.policy + ')').join(' · '),
          },
          h(Dot, { tone: item.hasDropPolicy ? 'warn' : 'on' }),
          (NFT_HOOK_LABELS[item.hook] || item.hook) + ' · ' + (item.hasDropPolicy ? '默认拦截' : '默认放行'))))
        : null,

      data.rawTruncated
        ? h('div', { 'data-cm-warn': '', style: { marginTop: 'var(--cm-s2)' } },
          '规则全文超过 200 KB，下载或复制的 .nft 已被截断；如需完整导出请在宿主机执行 sudo nft list ruleset。')
        : null,

      h('div', { 'data-cm-fw-toolbar': '' },
        h('div', { 'data-cm-chips': '' },
          ...[
            ['all', '全部'],
            ['host', '宿主'],
            ['container', '容器'],
            ['other', '托管'],
          ].filter(pair => pair[0] === 'all' || countsByCategory[pair[0]] > 0).map(pair => h('button', {
            key: pair[0],
            'data-cm-chip': '',
            ...(category === pair[0] ? { 'data-on': '' } : {}),
            onClick: () => onChangeCategory && onChangeCategory(pair[0]),
          }, pair[1] + '（' + countsByCategory[pair[0]] + '）'))),
        h('input', {
          'data-cm-input': '',
          'data-cm-fw-search': '',
          value: query,
          placeholder: '搜索端口、链名、规则或集合…',
          onChange: e => onChangeQuery && onChangeQuery(e.target.value),
        }),
        query && onChangeQuery
          ? h('button', { 'data-cm-btn': '', 'data-cm-compact': '', onClick: () => onChangeQuery('') }, '清空')
          : null)),

    /* ── 2. 近期拦截（仅当有实际丢包命中且未搜索时，最多 3 条紧凑行） ── */
    dropHits.length > 0 && !searching
      ? h('div', { 'data-cm-card': '' },
        h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } },
          '近期拦截（' + dropHits.length + '）',
          h('div', { 'data-cm-grow': '' }),
          h('span', { 'data-cm-hint': '' }, '点一行定位规则链')),
        h('div', { 'data-cm-fw-hits': '' },
          ...dropHits.slice(0, 3).map((hit, index) => h('button', {
            key: hit.family + '/' + hit.table + '/' + hit.chain + '#' + index,
            'data-cm-fw-hitrow': '',
            title: hit.text,
            onClick: () => onChangeQuery && onChangeQuery(hit.chain),
          },
            h('span', { 'data-cm-fw-verdict': '', 'data-tone': 'bad' }, hit.logPrefix || hit.verdict),
            h('span', { 'data-cm-mono': '' }, hit.family + '/' + hit.table + ' · ' + hit.chain),
            h('span', { 'data-cm-grow': '' }),
            h('span', { 'data-cm-mono': '', 'data-cm-dim': '' }, hit.packets + ' 包 · ' + sizeText(hit.bytes))))))
      : null,

    /* ── 3. 规则表（宿主在前、容器次之、托管在后；原生 details） ── */
    visibleTables.length === 0
      ? h('div', { 'data-cm-card': '' },
        h('div', { 'data-cm-dim': '' }, tables.length === 0 ? '当前没有加载任何 nftables 规则表。' : '没有匹配当前筛选条件的规则。'))
      : h('div', { 'data-cm-fw-tables': '' },
        ...visibleTables.map(table => {
          const chains = Array.isArray(table.chains) ? table.chains : []
          const sets = Array.isArray(table.sets) ? table.sets : []
          const flowtables = Array.isArray(table.flowtables) ? table.flowtables : []
          const activeChains = chains
            .filter(chain => (chain.rules && chain.rules.length > 0) || (chain.isBase && chain.policy === 'drop') || searching)
            .sort((left, right) => {
              if (left.isBase !== right.isBase) return left.isBase ? -1 : 1
              return left.name.localeCompare(right.name)
            })
          const hiddenEmptyCount = chains.length - activeChains.length
          const badgeText = table.managedBy
            ? compactManagedBy(table.managedBy)
            : (NFT_OWNER_LABELS[table.owner] || table.owner)
          return h('details', {
            key: nftTableKey(table) + (searching ? ':search' : ':base'),
            'data-cm-details': '',
            'data-cm-fw-table': '',
            open: searching ? true : undefined,
          },
            h('summary', null,
              h('span', { 'data-cm-fw-summary': '' },
                h('strong', { 'data-cm-mono': '' }, table.family + ' ' + table.name),
                h('span', {
                  'data-cm-fw-owner': '',
                  'data-owner': nftOwnerCategory(table),
                }, badgeText),
                h('span', { 'data-cm-grow': '' }),
                h('span', { 'data-cm-dim': '', 'data-cm-mono': '' },
                  searching && table.matchCount > 0
                    ? '命中 ' + table.matchCount + ' 项'
                    : (table.ruleCount || 0) + ' 条规则' + (sets.length > 0 ? ' · ' + sets.length + ' 集合' : '')))),

            h('div', { 'data-cm-fw-tbody': '' },
              activeChains.length === 0
                ? h('div', { 'data-cm-dim': '', style: { fontSize: 'var(--cm-f-xs)' } },
                  hiddenEmptyCount > 0 ? '仅有 ' + hiddenEmptyCount + ' 条空链（默认放行）。' : '此表没有规则。')
                : activeChains.map(chain => h('div', { key: chain.name, 'data-cm-fw-chain': '' },
                  h('div', { 'data-cm-line': '', 'data-cm-fw-chead': '' },
                    h('strong', { 'data-cm-mono': '' }, chain.name),
                    chain.isBase && chain.hook
                      ? h('span', { 'data-cm-dim': '', style: { fontSize: 'var(--cm-f-xs)' } },
                        NFT_HOOK_LABELS[chain.hook] || chain.hook)
                      : null,
                    chain.isBase && chain.policy
                      ? h('span', {
                        'data-cm-fw-verdict': '',
                        'data-tone': chain.policy === 'drop' ? 'warn' : 'on',
                      }, 'policy ' + chain.policy)
                      : null,
                    h('div', { 'data-cm-grow': '' }),
                    h('span', { 'data-cm-dim': '', 'data-cm-mono': '', style: { fontSize: 'var(--cm-f-xs)' } },
                      (chain.rules || []).length + ' 条')),
                  (chain.rules || []).length === 0
                    ? h('div', { 'data-cm-dim': '', style: { fontSize: 'var(--cm-f-xs)' } }, '无规则，走默认策略')
                    : h('div', { 'data-cm-fw-rules': '' },
                      ...(chain.rules || []).map((rule, idx) => h('div', { key: idx, 'data-cm-fw-rule': '' },
                        h('span', { 'data-cm-fw-verdict': '', 'data-tone': nftVerdictTone(rule.verdict) }, rule.verdict || 'rule'),
                        h('span', { 'data-cm-mono': '', 'data-cm-fw-ruletext': '' }, rule.text),
                        rule.packets > 0
                          ? h('span', { 'data-cm-mono': '', 'data-cm-fw-counter': '' }, rule.packets + ' 包')
                          : null))))),

              hiddenEmptyCount > 0 && activeChains.length > 0
                ? h('div', { 'data-cm-dim': '', style: { fontSize: 'var(--cm-f-xs)' } },
                  '另有 ' + hiddenEmptyCount + ' 条空链（默认放行）已折叠。')
                : null,

              flowtables.length > 0
                ? h('div', { 'data-cm-dim': '', 'data-cm-mono': '', style: { fontSize: 'var(--cm-f-xs)' } },
                  'flowtable: ' + flowtables.map(ft => ft.name + (ft.devices?.length ? ' (' + ft.devices.join(', ') + ')' : '')).join(' · '))
                : null,

              sets.length > 0
                ? h('div', { 'data-cm-fw-sets': '' },
                  ...sets.map(item => h('details', { key: item.kind + ':' + item.name, 'data-cm-details': '', style: { marginBottom: 'var(--cm-s1)' } },
                    h('summary', null,
                      '@' + item.name + '（' + item.elementCount + ' 项）'),
                    item.elements.length === 0
                      ? h('div', { 'data-cm-dim': '', style: { fontSize: 'var(--cm-f-xs)' } }, '空集合')
                      : h('div', { 'data-cm-fw-setelems': '' },
                        ...item.elements.map((elem, idx) => h('span', { key: idx, 'data-cm-tip': '' }, elem)),
                        item.elementCount > item.elements.length
                          ? h('span', { 'data-cm-dim': '', style: { fontSize: 'var(--cm-f-xs)' } },
                            '… 共 ' + item.elementCount + ' 项')
                          : null))))
                : null))
        })))
}

export function FirewallPane({ onToast } = {}) {
  const [state, setState] = React.useState({ loading: true, data: null, error: null })
  const [category, setCategory] = React.useState('all')
  const [query, setQuery] = React.useState('')
  const [copied, setCopied] = React.useState(false)
  const mountedRef = React.useRef(true)
  const seqRef = React.useRef(0)
  const copyTimerRef = React.useRef(null)

  React.useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      seqRef.current += 1
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    }
  }, [])

  const load = React.useCallback(async () => {
    const seq = seqRef.current + 1
    seqRef.current = seq
    setState(prev => ({ loading: true, data: prev.data, error: null }))
    try {
      const value = await jget('/net/firewall')
      if (!mountedRef.current || seqRef.current !== seq) return
      setState({ loading: false, data: value, error: null })
    } catch (e) {
      if (!mountedRef.current || seqRef.current !== seq) return
      setState(prev => ({ loading: false, data: prev.data, error: e && e.message ? e.message : String(e) }))
    }
  }, [])

  React.useEffect(() => { load() }, [load])

  const copyRaw = async () => {
    const raw = state.data && state.data.raw ? state.data.raw : ''
    if (!raw) return
    const ok = await copyText(raw)
    if (!mountedRef.current) return
    if (ok) {
      setCopied(true)
      if (onToast) onToast('nftables 规则全文已复制')
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
      copyTimerRef.current = setTimeout(() => {
        copyTimerRef.current = null
        if (mountedRef.current) setCopied(false)
      }, 2000)
    } else if (onToast) {
      onToast({ bad: true, text: '复制失败，可点右侧「下载 .nft」保存' })
    }
  }

  return h(FirewallView, {
    data: state.data,
    loading: state.loading,
    error: state.error,
    category,
    query,
    copied,
    onChangeCategory: setCategory,
    onChangeQuery: setQuery,
    onRefresh: load,
    onCopyRaw: () => { void copyRaw() },
    onDownloadRaw: () => {
      if (state.data && state.data.raw) downloadText('nft-ruleset.nft', state.data.raw)
    },
  })
}

export function DiagnosePane() {
  const [target, setTarget] = React.useState('')
  const [count, setCount] = React.useState(4)
  const [busy, setBusy] = React.useState(false)
  const [result, setResult] = React.useState(null)
  const [error, setError] = React.useState(null)
  const ping = async () => {
    const host = target.trim()
    if (!host) return
    setBusy(true)
    setError(null)
    setResult(null)
    try {
      setResult(await jpost('/net/diagnose', { target: host, count }))
    } catch (e) {
      setError(e && e.message ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }
  return h('div', { 'data-cm-card': '' },
    h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, '连通性诊断'),
    h('div', { 'data-cm-dim': '', style: { marginBottom: '8px', fontSize: 'var(--cm-f-xs)' } },
      '从这台机往外 ping。填 IP 或域名，不带参数。'),
    h('div', { 'data-cm-formrow': '' },
      h('input', {
        'data-cm-input': '',
        placeholder: '8.8.8.8 或 baidu.com',
        value: target,
        onChange: e => setTarget(e.target.value),
        onKeyDown: e => { if (e.key === 'Enter') ping() },
        style: { flex: '1 1 auto' },
      }),
      h('select', {
        value: String(count),
        onChange: e => setCount(Number(e.target.value)),
        'data-cm-input': '',
        style: { flex: '0 0 90px' },
      }, [1, 2, 4, 6, 10].map(n => h('option', { key: n, value: String(n) }, n + ' 个包'))),
      h('button', { 'data-cm-btn': '', disabled: busy || !target.trim(), onClick: ping }, busy ? 'ping 中…' : 'ping')),
    error ? h('div', { 'data-cm-warn': '', style: { marginTop: '8px' } }, error) : null,
    result
      ? h('div', { style: { marginTop: '10px' } },
        h('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } },
          h(Dot, { tone: result.ok ? 'on' : 'off' }),
          h('strong', null, result.target),
          h('span', { 'data-cm-dim': '' }, result.ok ? '通' : '不通')),
        result.rtt
          ? h('div', { 'data-cm-mono': '', style: { fontSize: 'var(--cm-f-sm)', marginTop: '4px' } },
            'rtt min/avg/max = ' + result.rtt.min + ' / ' + result.rtt.avg + ' / ' + result.rtt.max + ' ms',
            result.lossPercent ? ' · 丢包 ' + result.lossPercent + '%' : '')
          : h('div', { 'data-cm-dim': '', style: { marginTop: '4px', fontSize: 'var(--cm-f-sm)' } }, result.reason || ''),
        h('pre', { 'data-cm-mono': '', style: { margin: '6px 0 0', fontSize: 'var(--cm-f-xs)', whiteSpace: 'pre-wrap' } },
          result.output || ''))
      : null)
}

export function HostDnsView({ hostNet, busy, run }) {
  const data = hostNet.data
  const dns = data && data.dns ? data.dns : []
  return h('div', null,
    h('div', { 'data-cm-card': '' },
      h('div', { 'data-cm-ghead': '', style: { paddingLeft: 0 } }, '系统 DNS（/etc/resolv.conf）'),
      dns.length === 0
        ? h('div', { 'data-cm-dim': '' }, '没有配置 nameserver。')
        : h('div', { 'data-cm-mono': '', style: { fontSize: 'var(--cm-f-sm)' } }, dns.join('\n'))),
    h(ConnectionDnsForm, { connections: data && data.connections ? data.connections : [], busy, run }))
}

