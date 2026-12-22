#!/usr/bin/env node
/**
 * 本机独立开发预览服务：仅监听 127.0.0.1，直接挂载插件 REST/WebSocket 与前端面板。
 * 无需完整 DSH 宿主；默认数据目录落在临时目录（配合 systemd PrivateTmp 退出即清理）。
 */

import { existsSync, mkdtempSync, readFileSync, rmSync, watch } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { buildClient } from './build-client.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
let ownedTempDir = null
if (!process.env.DSH_CM_DIR && !process.env.DSH_HOME) {
  ownedTempDir = mkdtempSync(join(tmpdir(), 'dsh-cm-dev-'))
  process.env.DSH_CM_DIR = ownedTempDir
}

const PORT = Number(process.env.PORT || 3085)
const HOST = '127.0.0.1'
const PACKAGE = createRequire(import.meta.url)('../package.json')
const INSTALL_SCRIPT = join(ROOT, 'helper', 'install-helper.sh')

const { PREFIX, createApi } = await import('../lib/api.js')
const { createActions } = await import('../lib/actions.js')
const { createAlerter } = await import('../lib/alerts.js')
const { createAudit } = await import('../lib/audit.js')
const { createCapabilityProbe } = await import('../lib/capabilities.js')
const { createComposeService } = await import('../lib/compose/service.js')
const { createConfigStore, paths } = await import('../lib/config.js')
const { createFileService } = await import('../lib/files.js')
const { createJobStore } = await import('../lib/jobs.js')
const { createMetricsStore, createSampler } = await import('../lib/metrics.js')
const { createNodeRegistry } = await import('../lib/nodes.js')
const { createPendingStore } = await import('../lib/pending.js')
const { createPlanner } = await import('../lib/plan.js')
const { createHostTelemetryCollector } = await import('../lib/telemetry/collector.js')
const { createTerminalService } = await import('../lib/terminal.js')
const { createTrashStore } = await import('../lib/trash.js')

if (!existsSync(join(ROOT, 'client.js'))) {
  await buildClient()
}

const configStore = createConfigStore({})
const dataPaths = paths()
const audit = createAudit({ file: dataPaths.audit, keepLines: configStore.get().auditKeepLines })
const pendings = createPendingStore({ file: dataPaths.pending, ttlSeconds: configStore.get().confirmTtlSeconds })
const helperHint = () => 'sudo bash ' + INSTALL_SCRIPT
const metrics = createMetricsStore({
  file: dataPaths.metrics,
  intervalSeconds: configStore.get().metrics.intervalSeconds,
  keepDays: configStore.get().metrics.keepDays,
  maxBytes: configStore.get().metrics.maxBytes,
})
const telemetry = createHostTelemetryCollector({ configStore, metrics, dataPaths })
const registry = createNodeRegistry(configStore, { helperHint, lxc: { helperHint }, telemetry })
const compose = createComposeService({ configStore, registry, audit })
const jobs = createJobStore({ file: dataPaths.jobs, maxRunning: configStore.get().jobsMaxRunning })
const capabilities = createCapabilityProbe()
const planner = createPlanner({ registry, compose })
const files = createFileService({ registry })
const trash = createTrashStore({ file: dataPaths.trash })
const actions = createActions({ registry, configStore, pendings, audit, compose, planner, jobs, files, trash })
const alerter = createAlerter({
  configStore,
  audit,
  post: async () => ({ ok: false, status: 0, error: '开发预览模式未启用外发告警' }),
})
const verify = () => ({ ok: true, principal: { kind: 'owner' } })
const api = createApi({
  registry,
  configStore,
  pendings,
  actions,
  audit,
  verify,
  helperHint,
  compose,
  jobs,
  capabilities,
  metrics,
  telemetry,
  files,
  trash,
  alerts: alerter,
  info: { name: PACKAGE.name, version: PACKAGE.version },
})
const terminal = createTerminalService({ registry, verify })
const sampler = createSampler({
  metrics,
  registry,
  intervalSeconds: configStore.get().metrics.intervalSeconds,
})
if (configStore.get().metrics.enabled) sampler.start()

const STATIC_ASSETS = new Map([
  ['/dev/react.js', join(ROOT, 'node_modules', 'react', 'umd', 'react.development.js')],
  ['/dev/react-dom.js', join(ROOT, 'node_modules', 'react-dom', 'umd', 'react-dom.development.js')],
  ['/dev/client.js', join(ROOT, 'client.js')],
])

const INDEX_HTML = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>容器台 · 开发预览</title>
  <style>
    :root {
      --dsw-alias-bg-base: #f7f8fa;
      --dsw-alias-card-fill: #ffffff;
      --dsw-alias-card-fill-hover: #f3f4f6;
      --dsw-alias-button-elevated-fill: #e5e7eb;
      --dsw-alias-interactive-bg-hover: rgba(15, 23, 42, 0.06);
      --dsw-alias-border-selected: #94a3b8;
      --dsw-alias-label-primary: #0f172a;
      --dsw-alias-label-secondary: #475569;
      --dsw-alias-label-tertiary: #94a3b8;
      --dsw-alias-state-success-primary: #16a34a;
      --dsw-alias-state-warn-primary: #f59e0b;
      --dsw-alias-state-warn-label: #b45309;
      --dsw-alias-state-error-primary: #dc2626;
      --dsw-focus-ring-color: #2563eb;
      --dsw-static-blue-400: #60a5fa;
      --dsw-static-blue-600: #2563eb;
      --dsw-static-neutral-bluish-00: #ffffff;
    }
    body[data-ds-dark-theme] {
      --dsw-alias-bg-base: #0d1117;
      --dsw-alias-card-fill: #161b22;
      --dsw-alias-card-fill-hover: #1c222b;
      --dsw-alias-button-elevated-fill: #262c36;
      --dsw-alias-interactive-bg-hover: rgba(240, 246, 252, 0.08);
      --dsw-alias-border-selected: #484f58;
      --dsw-alias-label-primary: #e6edf3;
      --dsw-alias-label-secondary: #8b949e;
      --dsw-alias-label-tertiary: #6e7681;
      --dsw-alias-state-success-primary: #3fb950;
      --dsw-alias-state-warn-primary: #d29922;
      --dsw-alias-state-warn-label: #e3b341;
      --dsw-alias-state-error-primary: #f85149;
      --dsw-focus-ring-color: #60a5fa;
      --dsw-static-blue-400: #60a5fa;
      --dsw-static-blue-600: #3b82f6;
      --dsw-static-neutral-bluish-00: #ffffff;
    }
    html, body, #root { margin: 0; height: 100%; font-family: system-ui, -apple-system, sans-serif; }
    #theme-toggle {
      position: fixed; right: 12px; bottom: 12px; z-index: 9999;
      border: 1px solid var(--dsw-alias-border-selected); border-radius: 999px;
      background: var(--dsw-alias-card-fill); color: var(--dsw-alias-label-primary);
      padding: 4px 10px; font-size: 12px; cursor: pointer; opacity: 0.82;
    }
    #theme-toggle:hover { opacity: 1; }
  </style>
</head>
<body data-ds-dark-theme>
  <div id="root"></div>
  <button id="theme-toggle" type="button">切换亮/暗</button>
  <script src="/dev/react.js"></script>
  <script src="/dev/react-dom.js"></script>
  <script>
    (function () {
      let PanelComponent = null
      window.__ModuleLoader__ = {
        load(spec) {
          const plugin = spec.factory((id) => {
            if (id === 'react') return window.React
            throw new Error('未知模块：' + id)
          })
          const slots = {
            inject(_slot, fn) { fn() },
            register(meta, component) {
              if (meta && meta.name === 'main') PanelComponent = component
              return () => {}
            },
          }
          plugin.apply({ effect: (fn) => fn(), slots })
        },
      }
      document.getElementById('theme-toggle').addEventListener('click', () => {
        if (document.body.hasAttribute('data-ds-dark-theme')) {
          document.body.removeAttribute('data-ds-dark-theme')
        } else {
          document.body.setAttribute('data-ds-dark-theme', '')
        }
      })
      const script = document.createElement('script')
      script.src = '/dev/client.js'
      script.onerror = () => {
        document.getElementById('root').textContent = '加载 /dev/client.js 失败，请检查开发服务日志。'
      }
      script.onload = () => {
        if (!PanelComponent) {
          document.getElementById('root').textContent = '未能挂载容器面板'
          return
        }
        window.ReactDOM.createRoot(document.getElementById('root')).render(window.React.createElement(PanelComponent))
      }
      document.head.appendChild(script)
    })()
  </script>
</body>
</html>
`

const server = createServer((req, res) => {
  const pathname = new URL(req.url || '/', 'http://' + HOST).pathname
  if (pathname === '/' || pathname === '/index.html') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' })
    res.end(INDEX_HTML)
    return
  }
  const asset = STATIC_ASSETS.get(pathname)
  if (asset) {
    try {
      const content = readFileSync(asset)
      res.writeHead(200, { 'content-type': 'application/javascript; charset=utf-8', 'cache-control': 'no-store' })
      res.end(content)
    } catch (error) {
      res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' })
      res.end(String(error && error.message ? error.message : error))
    }
    return
  }
  if (pathname === PREFIX + '/terminal-stream') {
    Promise.resolve(terminal.handleStream(req, res)).catch((error) => {
      if (res.headersSent) return
      res.statusCode = 500
      res.setHeader('content-type', 'application/json; charset=utf-8')
      res.end(JSON.stringify({ ok: false, error: { code: 'INTERNAL', message: String(error && error.message) } }))
    })
    return
  }
  if (pathname === PREFIX + '/terminal-input') {
    Promise.resolve(terminal.handleInput(req, res)).catch((error) => {
      if (res.headersSent) return
      res.statusCode = 500
      res.setHeader('content-type', 'application/json; charset=utf-8')
      res.end(JSON.stringify({ ok: false, error: { code: 'INTERNAL', message: String(error && error.message) } }))
    })
    return
  }
  if (pathname === PREFIX || pathname.startsWith(PREFIX + '/')) {
    Promise.resolve(api.handle(req, res)).catch((error) => {
      if (res.headersSent) return
      res.statusCode = 500
      res.setHeader('content-type', 'application/json; charset=utf-8')
      res.end(JSON.stringify({ ok: false, error: { code: 'INTERNAL', message: String(error && error.message) } }))
    })
    return
  }
  res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
  res.end('Not Found')
})

server.on('upgrade', (req, socket, head) => terminal.handleUpgrade(req, socket, head))

let rebuildTimer = null
const srcWatcher = watch(join(ROOT, 'src'), { recursive: true }, () => {
  if (rebuildTimer) clearTimeout(rebuildTimer)
  rebuildTimer = setTimeout(() => {
    rebuildTimer = null
    buildClient().catch((error) => {
      process.stderr.write('[devserver] 前端重建失败：' + String(error && error.message ? error.message : error) + '\n')
    })
  }, 80)
})
srcWatcher.on('error', (error) => {
  process.stderr.write('[devserver] 目录监听异常：' + String(error && error.message ? error.message : error) + '\n')
})

function shutdown() {
  if (rebuildTimer) clearTimeout(rebuildTimer)
  srcWatcher.close()
  sampler.stop()
  terminal.dispose()
  jobs.dispose()
  server.close(() => {
    if (ownedTempDir) rmSync(ownedTempDir, { recursive: true, force: true })
    process.exit(0)
  })
  server.closeAllConnections?.()
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

server.listen(PORT, HOST, () => {
  process.stdout.write(`[devserver] 容器台开发预览已启动：http://${HOST}:${PORT}/ （数据目录 ${dataPaths.dir}）\n`)
})
