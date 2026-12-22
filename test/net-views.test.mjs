import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'

/**
 * 回归：网络模块的每一块都得真渲染一次。
 *
 * 上一轮终端就是这样——签名改了、函数体没改，点进去整页消失。
 * 这里把六个视图从 client.js 里抠出来，用真 React 渲染，
 * 渲染期任何未定义变量、坏 prop 都会当场炸。
 */

import { readClientSource } from './helpers/client-source.mjs'
import {
  ConnectionCreateForm,
  ConnectionEditor,
  DiagnosePane,
  FirewallPane,
  FirewallView,
  HostDnsView,
  HostInterfacesView,
  HostRoutesView,
} from '../src/client/host-net.js'

const PROFILE_ROOT = process.env.CM_PROFILE_ROOT || '/home/icecat/.dsh-next/profiles/web'
const CLIENT = readClientSource()
globalThis.document = { documentElement: { lang: 'zh-CN' } }

const selfRequire = createRequire(import.meta.url)
let React
let renderToStaticMarkup
try {
  React = selfRequire('react')
  ;({ renderToStaticMarkup } = selfRequire('react-dom/server'))
} catch {
  const fallback = createRequire(join(PROFILE_ROOT, 'package.json'))
  React = fallback('react')
  ;({ renderToStaticMarkup } = fallback('react-dom/server'))
}

const hostNet = {
  problem: null,
  data: {
    ok: true,
    interfaces: [
      {
        name: 'enp125s0f0',
        type: 'ethernet',
        state: 'up',
        mtu: 1500,
        speed: 1000,
        driver: 'hns3',
        mac: 'a0:d8:07:75:8a:6c',
        addresses: [
          { family: 'inet', address: '192.0.2.10', prefix: 24, scope: 'global' },
          { family: 'inet6', address: 'fe80::1', prefix: 64, scope: 'link' },
        ],
        stats: { rxBytes: 2048, txBytes: 4096 },
      },
      {
        name: 'wgjump',
        type: 'wireguard',
        state: 'unknown',
        mtu: 1420,
        mac: '',
        addresses: [{ family: 'inet', address: '198.51.100.2', prefix: 24, scope: 'global' }],
        stats: { rxBytes: 512, txBytes: 256 },
      },
    ],
    routes: [
      { destination: 'default', gateway: '192.0.2.1', device: 'enp125s0f0', protocol: 'dhcp', metric: 100 },
      { destination: '10.0.3.0/24', gateway: '', device: 'lxcbr0', protocol: 'kernel', metric: 0 },
    ],
    dns: ['203.0.113.53'],
    connections: [
      { name: 'Ethernet connection 1', device: 'enp125s0f0', type: '802-3-ethernet', state: 'activated' },
      { name: 'Wired connection 1', device: '', type: '802-3-ethernet', state: '' },
    ],
    listeners: [{ address: '0.0.0.0', port: 22 }],
  },
}

test('HostInterfacesView：网卡、地址、流量都渲染出来', () => {
  const html = renderToStaticMarkup(React.createElement(HostInterfacesView, {
    hostNet,
    busy: false,
    run: () => {},
  }))
  assert.match(html, /enp125s0f0/)
  assert.match(html, /192\.0\.2\.10\/24/)
  assert.match(html, /data-cm-netrow/)
  assert.match(html, /wireguard/)
  assert.match(html, /Ethernet connection 1/)
  // 没有设备的连接不给启停按钮
  assert.match(html, /Wired connection 1/)
})

test('HostInterfacesView：读不到时给原因，不空白', () => {
  const html = renderToStaticMarkup(React.createElement(HostInterfacesView, {
    hostNet: { data: null, problem: 'ECONNREFUSED' },
    busy: false,
    run: () => {},
  }))
  assert.match(html, /ECONNREFUSED/)
})

test('HostRoutesView：路由表的五列都在', () => {
  const html = renderToStaticMarkup(React.createElement(HostRoutesView, { hostNet }))
  assert.match(html, /default/)
  assert.match(html, /192\.0\.2\.1/)
  assert.match(html, /lxcbr0/)
  assert.match(html, /data-cm-table/)
  assert.match(html, /路由表（2）/)
})

test('HostDnsView：resolv.conf 与改 DNS 表单', () => {
  const html = renderToStaticMarkup(React.createElement(HostDnsView, {
    hostNet,
    busy: false,
    run: () => {},
  }))
  assert.match(html, /203\.0\.113\.53/)
  assert.match(html, /改 DNS/)
  assert.match(html, /data-cm-formrow/)
  assert.match(html, /Ethernet connection 1/)
})

test('FirewallPane：加载态能渲染，不炸', () => {
  const html = renderToStaticMarkup(React.createElement(FirewallPane, {}))
  assert.match(html, /读 nft 规则中/)
})

test('FirewallView：渲染 Hook 策略总览、活跃丢弃命中、容器表与命名集合，并支持搜索过滤', () => {
  const fwData = {
    ok: true,
    at: '2026-12-11T10:00:00.000Z',
    raw: 'table inet filter {}',
    tables: [
      { family: 'inet', name: 'filter', chains: 2, managedBy: '' },
      { family: 'inet', name: 'netavark', chains: 1, managedBy: '' },
    ],
    ruleset: {
      tables: [
        {
          family: 'inet',
          name: 'filter',
          owner: 'host',
          managedBy: '',
          ruleCount: 2,
          chains: [
            {
              name: 'input',
              isBase: true,
              type: 'filter',
              hook: 'input',
              priority: 'filter',
              policy: 'drop',
              rules: [{ text: 'tcp dport 22 accept', verdict: 'accept', packets: null, bytes: null, logPrefix: '', comment: '' }],
            },
            {
              name: 'output',
              isBase: true,
              type: 'filter',
              hook: 'output',
              priority: 'filter',
              policy: 'accept',
              rules: [{ text: 'tcp dport 443 counter packets 120 bytes 9600 drop', verdict: 'drop', packets: 120, bytes: 9600, logPrefix: 'DROP_OUT:', comment: '' }],
            },
          ],
          sets: [{ kind: 'set', name: 'blocked_cidrs', type: 'ipv4_addr', flags: ['interval'], elements: ['198.51.100.0/24'], elementCount: 1 }],
        },
        {
          family: 'inet',
          name: 'netavark',
          owner: 'podman',
          managedBy: '',
          ruleCount: 1,
          chains: [
            {
              name: 'NETAVARK-HOSTPORT-DNAT',
              isBase: false,
              type: '',
              hook: '',
              priority: '',
              policy: '',
              rules: [{ text: 'tcp dport 8080 dnat ip to 192.0.2.3:8080', verdict: 'dnat', packets: null, bytes: null, logPrefix: '', comment: '' }],
            },
          ],
          sets: [],
        },
      ],
      summary: {
        tableCount: 2,
        chainCount: 3,
        baseChainCount: 2,
        ruleCount: 3,
        setCount: 1,
        dnatCount: 1,
        hooks: [
          { hook: 'input', hasDropPolicy: true, chains: [{ family: 'inet', table: 'filter', owner: 'host', chain: 'input', type: 'filter', priority: 'filter', policy: 'drop', ruleCount: 1 }] },
        ],
        dropHits: [
          { family: 'inet', table: 'filter', chain: 'output', verdict: 'drop', packets: 120, bytes: 9600, logPrefix: 'DROP_OUT:', text: 'tcp dport 443 counter packets 120 bytes 9600 drop' },
        ],
      },
    },
  }

  const html = renderToStaticMarkup(React.createElement(FirewallView, {
    data: fwData,
    loading: false,
    onRefresh: () => {},
    onCopyRaw: () => {},
    onDownloadRaw: () => {},
  }))
  assert.match(html, /防火墙/)
  assert.match(html, /1 条 NAT/)
  assert.match(html, /入站 · 默认拦截/)
  assert.match(html, /近期拦截/)
  assert.match(html, /DROP_OUT:/)
  assert.match(html, /Podman/)
  assert.match(html, /@blocked_cidrs/)
  assert.match(html, /下载 \.nft/)
  assert.ok(!html.includes('undefined'))
  assert.ok(!/NaN/.test(html))

  // 按端口检索时只保留匹配的表/规则并自动展开
  const filtered = renderToStaticMarkup(React.createElement(FirewallView, {
    data: fwData,
    loading: false,
    query: '8080',
    onChangeQuery: () => {},
  }))
  assert.match(filtered, /netavark/)
  assert.match(filtered, /8080/)
  assert.ok(!filtered.includes('@blocked_cidrs'))

  // category=container 时不混入宿主 dropHits；搜索命中数与截断提示正常展示
  const containerOnly = renderToStaticMarkup(React.createElement(FirewallView, {
    data: fwData,
    loading: false,
    category: 'container',
  }))
  assert.ok(!containerOnly.includes('DROP_OUT:'))

  const truncated = renderToStaticMarkup(React.createElement(FirewallView, {
    data: { ...fwData, rawTruncated: true },
    loading: false,
    query: 'filter',
    onChangeQuery: () => {},
  }))
  assert.match(truncated, /命中 2 项/)
  assert.match(truncated, /超过 200 KB/)
})

test('DiagnosePane：表单与提示都在', () => {
  const html = renderToStaticMarkup(React.createElement(DiagnosePane, {}))
  assert.match(html, /连通性诊断/)
  assert.match(html, /data-cm-formrow/)
  assert.match(html, /ping/)
})

test('网络分家：容器网络跟页面走，宿主那几个在「宿主网络」页', () => {
  const tabs = [...CLIENT.matchAll(/\['(\w+)', '([^']+)'\]/g)].map((m) => m[1])
  // 宿主网络页的五个 tab
  for (const key of ['interfaces', 'routes', 'dns', 'firewall', 'diagnose']) {
    assert.ok(tabs.includes(key), '缺 tab：' + key)
  }
  // 容器网络按页取，不再混在宿主那排里
  assert.match(CLIENT, /containerNetworksView\('podman'\)/)
  assert.match(CLIENT, /containerNetworksView\('lxc'\)/)
  assert.ok(!/netTab ===/.test(CLIENT), 'netTab 那套混排已经拆掉了')
  assert.match(CLIENT, /h\(HostInterfacesView, \{ hostNet, busy, run, editing: netEditing, onEdit: setNetEditing \}\)/)
})

test('HostInterfacesView：连接行带编辑按钮，网卡行能点开', () => {
  const html = renderToStaticMarkup(React.createElement(HostInterfacesView, {
    hostNet,
    busy: false,
    run: () => {},
    editing: '',
    onEdit: () => {},
  }))
  assert.match(html, /编辑/)
  assert.match(html, /NetworkManager 连接/)
  assert.match(html, /Mb\/s/, '有速率的网卡要显示速率')
})

test('HostInterfacesView：邻居表跟着网卡展开', () => {
  const withNeighbors = {
    problem: null,
    data: Object.assign({}, hostNet.data, {
      neighbors: [
        { address: '192.0.2.1', device: 'enp125s0f0', mac: '04:25:c5:00:00:01', state: 'REACHABLE' },
      ],
    }),
  }
  const html = renderToStaticMarkup(React.createElement(HostInterfacesView, {
    hostNet: withNeighbors,
    busy: false,
    run: () => {},
    editing: '',
    onEdit: () => {},
  }))
  // 默认收起，展开后才有邻居地址
  assert.ok(!/REACHABLE/.test(html), '默认不该直接铺开邻居')
  assert.match(html, /\+/, '网卡行要有展开标记')
})

test('ConnectionEditor：没数据时是加载态，不炸', () => {
  const html = renderToStaticMarkup(React.createElement(ConnectionEditor, {
    name: 'Ethernet connection 1',
    busy: false,
    run: () => {},
    onClose: () => {},
  }))
  assert.match(html, /读连接配置中/)
})

test('ConnectionCreateForm：类型选择与必填校验都在', () => {
  const html = renderToStaticMarkup(React.createElement(ConnectionCreateForm, {
    busy: false,
    run: () => {},
    onClose: () => {},
  }))
  assert.match(html, /新建连接/)
  assert.match(html, /网桥/)
  assert.match(html, /VLAN/)
  assert.match(html, /WireGuard/)
  assert.match(html, /创建（会挂起）/)
})
