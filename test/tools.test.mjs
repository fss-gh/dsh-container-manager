import assert from 'node:assert/strict'
import test from 'node:test'

import { registerTools } from '../lib/tools.js'

function loadTools(overrides = {}) {
  const registered = new Map()
  const ctx = {
    tools: {
      register(spec) {
        registered.set(spec.name, spec)
      },
    },
  }
  const configStore = {
    get: () => ({ authz: { aiRole: 'admin', deny: [] } }),
  }
  registerTools(ctx, {
    registry: overrides.registry ?? {},
    actions: overrides.actions ?? {},
    configStore,
  })
  return registered
}

test('container_quadlet op=reload 不需要 unit 参数', async () => {
  const reloadedNodes = []
  const tools = loadTools({
    registry: {
      quadletReload: async (node) => {
        reloadedNodes.push(node)
        return { reloaded: true }
      },
    },
  })
  const res = await tools.get('container_quadlet').execute({ op: 'reload', node: 'local-podman' })
  assert.equal(res.ok, true)
  assert.deepEqual(reloadedNodes, ['local-podman'])
})

test('container_action 接受 freeze / unfreeze / destroy 动词', async () => {
  const seen = []
  const tools = loadTools({
    actions: {
      containerAction: async (input) => {
        seen.push(input.action)
        return { status: 'done', ref: input.ref, action: input.action }
      },
    },
  })
  const exec = tools.get('container_action').execute
  for (const action of ['freeze', 'unfreeze', 'destroy']) {
    const res = await exec({ node: 'local-lxc', ref: 'demo', action })
    assert.equal(res.ok, true)
  }
  assert.deepEqual(seen, ['freeze', 'unfreeze', 'destroy'])
})

test('host_monitor 渲染首采缺失速率为 — 而非 0 B/s，并正确格式化有效速率', async () => {
  const tools = loadTools()
  const monitor = tools.get('host_monitor')
  assert.ok(monitor)

  const initial = monitor.output.render({}, {
    ok: true,
    system: {
      host: { hostname: 'box-01', osPrettyName: 'Linux', kernelRelease: '6.12', arch: 'x64' },
      cpu: { logicalCores: 4, usagePercent: null, load: { one: 0.2, five: 0.1, fifteen: 0.1 } },
      memory: { usedPercent: 25, usedBytes: 2 * 1024 ** 3, totalBytes: 8 * 1024 ** 3, availableBytes: 6 * 1024 ** 3, swapTotalBytes: 0 },
      diskIo: [{ name: 'sda', readBytesPerSec: null, writeBytesPerSec: null, busyPercent: null }],
      kernel: {
        ipForward: true,
        conntrack: { count: 100, max: 65536, usedPercent: 0.2 },
        fileHandles: { allocated: 12000, max: null, usedPercent: null },
      },
      network: [{ name: 'eth0', internal: false, virtual: false, rxBytesPerSec: null, txBytesPerSec: 2048 }],
      networkSummary: {
        rxBytesPerSec: null,
        txBytesPerSec: 2048,
        primaryCount: 1,
        activePrimaryCount: 1,
        totalCount: 1,
        errorInterfaces: [{ name: 'wg0', errors: 42, dropped: 3 }],
      },
    },
  })
  const rendered = initial.map(item => item.text).join('\n')
  assert.match(rendered, /sda 读 — \/ 写 —/)
  assert.match(rendered, /eth0 ↓ — ↑ 2\.0 KB\/s/)
  assert.match(rendered, /打开句柄 12000 \/ 不限/)
  assert.match(rendered, /网卡累计异常：wg0（错包 42 \/ 丢包 3）/)
  assert.doesNotMatch(rendered, /0 B\/s/)
})

test('network_host op=firewall 渲染结构化摘要而非原始大段 JSON', () => {
  const tools = loadTools()
  const netTool = tools.get('network_host')
  assert.ok(netTool)
  const out = netTool.output.render({ op: 'firewall' }, {
    ok: true,
    result: {
      ok: true,
      tables: [{ family: 'inet', name: 'filter', chains: 1, managedBy: '' }],
      ruleset: {
        tables: [{ family: 'inet', name: 'filter', owner: 'host', managedBy: '', chains: [{ name: 'input' }], sets: [], ruleCount: 3 }],
        summary: {
          tableCount: 1,
          chainCount: 1,
          baseChainCount: 1,
          ruleCount: 3,
          setCount: 0,
          hooks: [{ hook: 'input', hasDropPolicy: true, chains: [{ family: 'inet', table: 'filter', policy: 'drop' }] }],
          dropHits: [{ family: 'inet', table: 'filter', chain: 'input', verdict: 'drop', packets: 42, logPrefix: 'BLOCK:' }],
        },
      },
      raw: 'table inet filter {}',
    },
  })
  const text = out.map(item => item.text).join('\n')
  assert.match(text, /nftables：1 张表/)
  assert.match(text, /input\[drop\]/)
  assert.match(text, /BLOCK: \(42 包\)/)
})
