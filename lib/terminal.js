/**
 * 终端：把容器里的交互 shell 搬到面板上。
 *
 * 两种传输共用一套会话：
 *   - WebSocket（普通 http(s) 页面）
 *   - HTTP 流（桌面 dsh-app:// 页面：拿不到能带桌面私有凭证的浏览器 WebSocket，
 *     但 fetch 经 Electron main 转发时自带 cookie，可以走一条 NDJSON 长连接读输出，
 *     输入用带 x-cm-request 的 POST 串行写回）
 *
 * PTY 靠 util-linux 的 script 造出来（podman exec -it 在非 tty 下会报
 * "not a tty"，套一层 script 就有了 /dev/pts/N，实测可用）。
 *
 * 已知限制：script 不支持动态改窗口大小，所以 resize 只记录不发。
 */

import { randomUUID } from 'node:crypto'
import { spawn } from 'node:child_process'
import { StringDecoder } from 'node:string_decoder'

import { createConnection, handshake } from './ws.js'

const SAFE_NAME = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,62}$/
const SAFE_SHELL = /^(sh|bash|ash|zsh|dash)$/
const ALLOWED_HOSTS = new Set(['127.0.0.1', 'localhost', '[::1]', '::1'])
const HEARTBEAT_MS = 25_000

/**
 * WebSocket 的同源校验。
 *
 * 为什么不能只认 127.0.0.1：面板常常挂在反代后面（本机是 nginx 192.0.2.10:3086
 * → 127.0.0.1:3085），浏览器发来的 Host 是外部地址，硬编码白名单会把这种正常访问
 * 一律 403 —— 表现就是「WebSocket 连不上」，而实际上 nginx 转发得好好的。
 *
 * 所以：本机直连仍走老白名单；其它情况要求 Origin 与 Host 同源（比较主机名，
 * 忽略端口，因为反代内外端口本来就不一样）。同源校验才是这里真正的安全语义。
 */
export function originAllowed(req) {
  const hostHeader = String(req?.headers?.host || '').toLowerCase()
  const hostname = hostHeader.replace(/:\d+$/, '')
  const origin = req?.headers?.origin

  if (ALLOWED_HOSTS.has(hostname)) {
    if (!origin) return true
    try {
      return ALLOWED_HOSTS.has(new URL(String(origin)).hostname)
    } catch {
      return false
    }
  }

  if (!origin) return false
  try {
    return new URL(String(origin)).hostname.toLowerCase() === hostname
  } catch {
    return false
  }
}

function shellQuote(value) {
  return "'" + String(value).replace(/'/g, "'\\''") + "'"
}

function sendJson(res, status, value) {
  if (res.writableEnded || res.destroyed) return
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.setHeader('x-content-type-options', 'nosniff')
  res.end(JSON.stringify(value))
}

function failJson(res, status, message, code = 'UNAUTHORIZED') {
  sendJson(res, status, { ok: false, error: { code, message } })
}

function readJsonBody(req, limit = 2_000_000) {
  return new Promise((resolve, reject) => {
    let raw = ''
    let done = false
    const settle = (fn, value) => {
      if (done) return
      done = true
      fn(value)
    }
    req.setEncoding('utf8')
    req.on('data', chunk => {
      if (done) return
      raw += chunk
      if (raw.length > limit) {
        const error = new Error('请求体过大。')
        error.code = 'TOO_LARGE'
        settle(reject, error)
        req.resume()
      }
    })
    req.on('end', () => {
      if (done) return
      if (!raw.trim()) return settle(resolve, {})
      try {
        settle(resolve, JSON.parse(raw))
      } catch {
        const error = new Error('JSON 解析失败。')
        error.code = 'BAD_JSON'
        settle(reject, error)
      }
    })
    req.on('error', error => settle(reject, error))
  })
}

function errorText(error) {
  return error && error.message ? error.message : String(error)
}

export function createTerminalService({ registry, verify = null }) {
  const sessions = new Map()

  function authorize(req, peer) {
    if (typeof verify !== 'function') return { ok: true, principal: { kind: 'owner' } }
    const verdict = verify(req, peer)
    return verdict || { ok: false, status: 401, reason: '请求没通过认证。' }
  }

  function reject(socket, status, reason) {
    try {
      socket.write('HTTP/1.1 ' + status + ' ' + reason + '\r\nConnection: close\r\n\r\n')
      socket.end()
    } catch {
      // 连接已经断了
    }
  }

  function createSession({ writeFrame, endTransport }) {
    let child = null
    let closed = false
    let paused = false
    let resumeOutput = null
    const decoder = new StringDecoder('utf8')
    const pendingInput = []
    // Windows 桌面走 podman exec -i（没有 PTY）：xterm 回车发 \r，而非 TTY 的 shell 只认 \n。
    const enterAsNewline = process.platform === 'win32'

    function killChild() {
      if (!child) return
      const current = child
      child = null
      try {
        if (process.platform === 'win32') current.kill()
        else current.kill('SIGHUP')
      } catch { /* 已经退了 */ }
    }

    function send(frame) {
      if (closed) return true
      try {
        const ok = writeFrame(frame)
        if (ok === false) paused = true
        return ok !== false
      } catch {
        closeSession()
        return false
      }
    }

    function stop() {
      if (closed) return
      closed = true
      pendingInput.length = 0
      killChild()
    }

    function closeSession() {
      if (closed) return
      closed = true
      pendingInput.length = 0
      killChild()
      try { endTransport() } catch { /* 传输已经断了 */ }
    }

    function writeInput(data) {
      if (closed || typeof data !== 'string' || data.length === 0) return
      const input = enterAsNewline ? data.replace(/\r\n?/g, '\n') : data
      if (!child) {
        // 客户端可能在 shell 还没起来时就把输入送到了。等子进程就绪后再灌进去。
        pendingInput.push(input)
        if (pendingInput.length > 256) pendingInput.shift()
        return
      }
      try { child.stdin.write(input) } catch { /* 管道关了 */ }
    }

    function resume() {
      if (closed || !paused) return
      paused = false
      const current = resumeOutput
      resumeOutput = null
      if (current) {
        try { current() } catch { /* 忽略 */ }
      }
    }

    async function start({ nodeId, ref, shell }) {
      let node = null
      try {
        node = registry.find(nodeId || 'local-podman')
        if (!node) throw new Error('节点不存在：' + (nodeId || 'local-podman'))
      } catch (error) {
        send({ type: 'error', message: errorText(error) })
        closeSession()
        return
      }

      // 容器存不存在先说清楚，别让用户对着黑屏猜。
      try {
        await registry.inspect(node.id, ref)
      } catch (error) {
        if (closed) return
        send({ type: 'error', message: '打不开终端：' + errorText(error) })
        closeSession()
        return
      }
      if (closed) return

      try {
        if (process.platform === 'win32') {
          if (node.kind === 'lxc') {
            send({ type: 'error', message: 'LXC 终端只支持 Linux 宿主，Windows 上不可用。' })
            closeSession()
            return
          }
          // Windows 没有 script(1)，也没有内置 PTY：退回无 PTY 的 podman exec -i。
          child = spawn('podman', ['exec', '-i', ref, shell], {
            stdio: ['pipe', 'pipe', 'pipe'],
            env: process.env,
            windowsHide: true,
          })
        } else {
          const inner = node.kind === 'lxc'
            ? 'sudo -n lxc-attach -n ' + shellQuote(ref) + ' -- ' + shell
            : 'podman exec -it ' + shellQuote(ref) + ' ' + shell
          child = spawn('script', ['-qfec', inner, '/dev/null'], {
            stdio: ['pipe', 'pipe', 'pipe'],
            env: process.env,
            windowsHide: true,
          })
        }
      } catch (error) {
        send({ type: 'error', message: '起不了终端：' + errorText(error) })
        closeSession()
        return
      }

      if (closed) {
        killChild()
        return
      }

      child.stdin.on('error', () => { /* 对端退出时写会失败，忽略 */ })

      const forward = (chunk) => {
        if (closed) return
        const text = decoder.write(chunk)
        if (!text) return
        const ok = send({ type: 'data', data: text })
        if (ok || closed || !child) return
        const current = child
        try { current.stdout.pause() } catch { /* 忽略 */ }
        try { current.stderr.pause() } catch { /* 忽略 */ }
        resumeOutput = () => {
          try { current.stdout.resume() } catch { /* 忽略 */ }
          try { current.stderr.resume() } catch { /* 忽略 */ }
        }
      }
      child.stdout.on('data', forward)
      child.stderr.on('data', forward)

      child.on('error', (error) => {
        if (closed) return
        send({ type: 'error', message: '终端进程出错：' + errorText(error) })
        closeSession()
      })

      child.on('exit', (code, signal) => {
        if (closed) return
        const current = child
        child = null
        const rest = decoder.end()
        if (rest) send({ type: 'data', data: rest })
        send({ type: 'exit', code, signal })
        closeSession()
        // 上面已经结束了；这里只是让闭包不保留已退出的进程。
        void current
      })

      while (pendingInput.length && child) {
        const data = pendingInput.shift()
        try { child.stdin.write(data) } catch { /* 管道关了 */ }
      }

      send({ type: 'ready', node: node.id, ref, shell })
    }

    return {
      start,
      writeInput,
      resume,
      shutdown: closeSession,
      dispose: stop,
      get closed() { return closed },
    }
  }

  function handleUpgrade(req, socket, head, peer) {
    // 一个坏请求不该把 DSH 主进程带下水 —— 这里所有意外都要自己吞掉。
    try {
      const url = new URL(req.url || '/', 'http://127.0.0.1')
      // 先走和 REST 同一套认证；再过一遍本机来源检查（双保险）。
      const verdict = authorize(req, peer)
      if (!verdict || verdict.ok !== true) {
        return reject(socket, verdict && verdict.status ? verdict.status : 401, 'Unauthorized')
      }
      if (!originAllowed(req)) return reject(socket, 403, 'Forbidden')
      const nodeId = String(url.searchParams.get('node') || '')
      const ref = String(url.searchParams.get('ref') || '')
      const shellParam = String(url.searchParams.get('shell') || '')
      const shell = SAFE_SHELL.test(shellParam) ? shellParam : 'sh'
      if (!ref || !SAFE_NAME.test(ref)) return reject(socket, 400, 'Bad Request')
      if (!handshake(req, socket)) return reject(socket, 400, 'Bad Request')

      let session = null
      const conn = createConnection(socket, {
        onMessage(text) {
          let frame = null
          try { frame = JSON.parse(text) } catch { return }
          if (!frame || typeof frame.type !== 'string') return
          if (frame.type === 'input' && typeof frame.data === 'string') {
            session?.writeInput(frame.data)
            return
          }
          if (frame.type === 'resize') {
            // script 改不了窗口大小，记下来但不假装做到
            return
          }
          if (frame.type === 'ping') conn.send(JSON.stringify({ type: 'pong', at: Date.now() }))
        },
        onClose() {
          session?.dispose()
        },
      })
      session = createSession({
        writeFrame: frame => {
          conn.send(JSON.stringify(frame))
          return true
        },
        endTransport: () => conn.close(),
      })
      void session.start({ nodeId, ref, shell })
    } catch {
      reject(socket, 400, 'Bad Request')
    }
  }

  async function handleStream(req, res, peer) {
    let started = false
    try {
      const verdict = authorize(req, peer)
      if (!verdict || verdict.ok !== true) {
        return failJson(res, verdict && verdict.status ? verdict.status : 401, verdict && verdict.reason ? verdict.reason : '请求没通过认证。')
      }
      if (!verdict.principal || verdict.principal.kind !== 'owner') {
        return failJson(res, 403, '终端只允许应用 owner 打开。')
      }
      const url = new URL(req.url || '/', 'http://127.0.0.1')
      const nodeId = String(url.searchParams.get('node') || '')
      const ref = String(url.searchParams.get('ref') || '')
      const shellParam = String(url.searchParams.get('shell') || '')
      const shell = SAFE_SHELL.test(shellParam) ? shellParam : 'sh'
      if (!ref || !SAFE_NAME.test(ref)) {
        return failJson(res, 400, '容器名不合法。', 'BAD_ARGS')
      }

      const sessionId = randomUUID()
      res.statusCode = 200
      res.setHeader('content-type', 'application/x-ndjson; charset=utf-8')
      res.setHeader('cache-control', 'no-store, no-transform')
      res.setHeader('x-content-type-options', 'nosniff')
      res.setHeader('x-accel-buffering', 'no')
      res.setHeader('x-terminal-session', sessionId)
      if (typeof res.flushHeaders === 'function') res.flushHeaders()
      started = true

      const writeFrame = (frame) => {
        if (res.writableEnded || res.destroyed) return false
        return res.write(JSON.stringify(frame) + '\n') !== false
      }
      const endTransport = () => {
        if (!res.writableEnded) {
          try { res.end() } catch { /* 连接已经断了 */ }
        }
      }
      const session = createSession({ writeFrame, endTransport })
      sessions.set(sessionId, session)

      // 桌面端 fetch 经 Electron main 的 Node fetch 转发，空转数分钟后可能被 bodyTimeout
      // 掐掉。定期写一条心跳让长连接保持活动，客户端不认识这个帧就直接忽略。
      const heartbeat = setInterval(() => {
        if (session.closed) return
        try { writeFrame({ type: 'heartbeat', at: Date.now() }) } catch { /* 忽略 */ }
      }, HEARTBEAT_MS)
      if (heartbeat && typeof heartbeat.unref === 'function') heartbeat.unref()

      const cleanup = () => {
        clearInterval(heartbeat)
        session.dispose()
        sessions.delete(sessionId)
      }
      res.on('close', cleanup)
      if (typeof res.on === 'function') res.on('drain', () => session.resume())

      await session.start({ nodeId, ref, shell })
    } catch (error) {
      if (!started) {
        failJson(res, 500, errorText(error), 'INTERNAL')
      } else {
        try { res.end() } catch { /* 连接已经断了 */ }
      }
    }
  }

  async function handleInput(req, res, peer) {
    try {
      const verdict = authorize(req, peer)
      if (!verdict || verdict.ok !== true) {
        return failJson(res, verdict && verdict.status ? verdict.status : 401, verdict && verdict.reason ? verdict.reason : '请求没通过认证。')
      }
      if (!verdict.principal || verdict.principal.kind !== 'owner') {
        return failJson(res, 403, '终端输入只允许应用 owner 发送。')
      }
      const headers = req.headers || {}
      const type = String(headers['content-type'] ?? '').toLowerCase()
      if (!type.includes('application/json')) {
        return failJson(res, 415, '写请求必须是 application/json。', 'BAD_ARGS')
      }
      if (String(headers['x-cm-request'] ?? '') !== '1') {
        return failJson(res, 403, '缺少 x-cm-request 头。')
      }
      const url = new URL(req.url || '/', 'http://127.0.0.1')
      const sessionId = String(url.searchParams.get('session') || '')
      if (!sessionId) return failJson(res, 400, '缺少终端会话号。', 'BAD_ARGS')
      const session = sessions.get(sessionId)
      if (!session) return failJson(res, 404, '终端会话不存在或已经结束。', 'NOT_FOUND')

      let frame = null
      try {
        frame = await readJsonBody(req)
      } catch (error) {
        const status = error && error.code === 'TOO_LARGE' ? 413 : 400
        return failJson(res, status, errorText(error), 'BAD_ARGS')
      }
      if (!frame || typeof frame !== 'object') {
        return failJson(res, 400, '终端请求格式不对。', 'BAD_ARGS')
      }
      if (frame.type === 'input') {
        if (typeof frame.data !== 'string') return failJson(res, 400, 'input 需要字符串 data。', 'BAD_ARGS')
        session.writeInput(frame.data)
        return sendJson(res, 200, { ok: true, data: { ok: true } })
      }
      if (frame.type === 'resize') {
        // script 改不了窗口大小，记下来但不假装做到
        return sendJson(res, 200, { ok: true, data: { ok: true } })
      }
      if (frame.type === 'ping') {
        return sendJson(res, 200, { ok: true, data: { at: Date.now() } })
      }
      if (frame.type === 'close') {
        session.shutdown()
        return sendJson(res, 200, { ok: true, data: { ok: true } })
      }
      return failJson(res, 400, '不支持的终端请求类型。', 'BAD_ARGS')
    } catch (error) {
      return failJson(res, 500, errorText(error), 'INTERNAL')
    }
  }

  return {
    handleUpgrade,
    handleStream,
    handleInput,
    dispose() {
      for (const session of sessions.values()) {
        try { session.shutdown() } catch { /* 忽略 */ }
      }
      sessions.clear()
    },
  }
}
