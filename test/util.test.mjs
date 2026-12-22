import test from 'node:test'
import assert from 'node:assert/strict'

import {
  CmError,
  ERR,
  asCmError,
  assertCidr,
  assertContainerName,
  assertImage,
  assertInterfaceName,
  assertIpv4,
  assertNetworkName,
  clampInt,
  digest,
  execFileAsync,
  execFileBuffer,
  newToken,
  parseJson,
  pick,
  requireOk,
  safeJson,
} from '../lib/util.js'

test('容器名：合法与非法', () => {
  assert.equal(assertContainerName('catstar-next'), 'catstar-next')
  assert.equal(assertContainerName('a_b.c-d'), 'a_b.c-d')
  assert.throws(() => assertContainerName(''), /不能为空/)
  assert.throws(() => assertContainerName('-bad'), /不合法/)
  assert.throws(() => assertContainerName('a b'), /不合法/)
  assert.throws(() => assertContainerName('x'.repeat(64)), /太长/)
})

test('网络名与镜像引用', () => {
  assert.equal(assertNetworkName('cm-net'), 'cm-net')
  assert.equal(assertImage('docker.io/library/alpine:3.20'), 'docker.io/library/alpine:3.20')
  assert.throws(() => assertImage('bad image'), /不合法/)
})

test('CIDR 校验', () => {
  assert.equal(assertCidr('10.0.3.0/24'), '10.0.3.0/24')
  assert.equal(assertCidr('fd00::/64'), 'fd00::/64')
  assert.throws(() => assertCidr('10.0.3.0'), /必须是/)
  assert.throws(() => assertCidr('10.0.3.0/33'), /前缀/)
  assert.throws(() => assertCidr('nope/24'), /地址部分/)
})

test('IPv4 与接口名', () => {
  assert.equal(assertIpv4('127.0.0.1'), '127.0.0.1')
  assert.throws(() => assertIpv4('::1'), /不是合法 IPv4/)
  assert.equal(assertInterfaceName('lxcbr0'), 'lxcbr0')
  assert.throws(() => assertInterfaceName('bad name'), /不合法/)
})

test('clampInt / pick / safeJson', () => {
  assert.equal(clampInt('50', 1, 100, 10), 50)
  assert.equal(clampInt('500', 1, 100, 10), 100)
  assert.equal(clampInt('nope', 1, 100, 10), 10)
  assert.deepEqual(pick({ a: 1, b: 2, c: 3 }, ['a', 'c', 'd']), { a: 1, c: 3 })
  assert.deepEqual(safeJson('{"a":1}', {}), { a: 1 })
  assert.deepEqual(safeJson('not json', { fallback: true }), { fallback: true })
})

test('parseJson 与错误归一', () => {
  assert.deepEqual(parseJson('{"a":1}'), { a: 1 })
  assert.equal(parseJson(''), null)
  assert.throws(() => parseJson('nope'), /不是合法 JSON/)
  assert.equal(asCmError(new Error('boom')).code, ERR.INTERNAL)
  assert.equal(asCmError(new CmError(ERR.BAD_ARGS, 'x')).code, ERR.BAD_ARGS)
})

test('token 与摘要稳定', () => {
  const a = newToken('cm')
  const b = newToken('cm')
  assert.match(a, /^cm-[0-9a-f]{32}$/)
  assert.notEqual(a, b)
  assert.equal(digest({ a: 1 }), digest({ a: 1 }))
  assert.notEqual(digest({ a: 1 }), digest({ a: 2 }))
})

test('execFileAsync 与 execFileBuffer：正常退出、非零退出、命令缺失、超时、中止、信号终止与 maxBuffer 溢出', async () => {
  const okText = await execFileAsync(process.execPath, ['-e', 'process.stdout.write("hello")'])
  assert.equal(okText.code, 0)
  assert.equal(okText.stdout, 'hello')
  assert.equal(okText.stderr, '')
  assert.equal(okText.timedOut, false)
  assert.equal(okText.missing, false)
  assert.equal(okText.maxBufferExceeded, false)

  const okBin = await execFileBuffer(process.execPath, ['-e', 'process.stdout.write(Buffer.from([0, 1, 2, 255]))'])
  assert.equal(okBin.code, 0)
  assert.ok(Buffer.isBuffer(okBin.stdout))
  assert.deepEqual([...okBin.stdout], [0, 1, 2, 255])
  assert.equal(okBin.timedOut, false)
  assert.equal(okBin.missing, false)
  assert.equal(okBin.maxBufferExceeded, false)

  const nonZeroWithErr = await execFileAsync(process.execPath, ['-e', 'process.stderr.write("boom"); process.exit(7)'])
  assert.equal(nonZeroWithErr.code, 7)
  assert.equal(nonZeroWithErr.stderr, 'boom')
  assert.equal(nonZeroWithErr.timedOut, false)
  assert.equal(nonZeroWithErr.missing, false)
  assert.equal(nonZeroWithErr.maxBufferExceeded, false)

  const nonZeroSilent = await execFileAsync(process.execPath, ['-e', 'process.exit(3)'])
  assert.equal(nonZeroSilent.code, 3)
  assert.ok(nonZeroSilent.stderr.length > 0)
  assert.equal(nonZeroSilent.timedOut, false)
  assert.equal(nonZeroSilent.maxBufferExceeded, false)

  const missingText = await execFileAsync('__dsh_cm_definitely_missing_binary__', [])
  assert.equal(missingText.code, null)
  assert.equal(missingText.missing, true)
  assert.equal(missingText.timedOut, false)
  assert.equal(missingText.maxBufferExceeded, false)
  assert.ok(missingText.stderr.length > 0)

  const missingBin = await execFileBuffer('__dsh_cm_definitely_missing_binary__', [])
  assert.equal(missingBin.code, null)
  assert.ok(Buffer.isBuffer(missingBin.stdout))
  assert.equal(missingBin.missing, true)
  assert.equal(missingBin.timedOut, false)
  assert.equal(missingBin.maxBufferExceeded, false)

  const timedOut = await execFileAsync(process.execPath, ['-e', 'setTimeout(() => {}, 10000)'], { timeoutMs: 80 })
  assert.equal(timedOut.code, null)
  assert.equal(timedOut.timedOut, true)
  assert.equal(timedOut.missing, false)
  assert.equal(timedOut.maxBufferExceeded, false)

  const controller = new AbortController()
  setTimeout(() => controller.abort(), 50)
  const aborted = await execFileAsync(process.execPath, ['-e', 'setTimeout(() => {}, 10000)'], { signal: controller.signal })
  assert.equal(aborted.code, null)
  assert.equal(aborted.timedOut, false)
  assert.equal(aborted.missing, false)
  assert.equal(aborted.maxBufferExceeded, false)
  assert.ok(aborted.stderr.length > 0)

  if (process.platform !== 'win32') {
    // Windows 的 process.kill 没有 POSIX 的 SIGUSR2 信号语义，退出表现为非零退出码。
    const signaled = await execFileAsync(process.execPath, ['-e', 'process.kill(process.pid, "SIGUSR2")'])
    assert.equal(signaled.code, null)
    assert.equal(signaled.timedOut, false)
    assert.equal(signaled.missing, false)
    assert.equal(signaled.maxBufferExceeded, false)
    assert.ok(signaled.stderr.length > 0)
  }

  const overflowText = await execFileAsync(
    process.execPath,
    ['-e', 'process.stdout.write("x".repeat(4096))'],
    { maxBuffer: 256 },
  )
  assert.equal(overflowText.code, null)
  assert.equal(overflowText.maxBufferExceeded, true)
  assert.equal(overflowText.timedOut, false)
  assert.equal(overflowText.missing, false)
  assert.ok(overflowText.stderr.length > 0)
  assert.throws(
    () => requireOk(overflowText, { command: 'node' }),
    (err) => err instanceof CmError && err.code === ERR.PAYLOAD_TOO_LARGE,
  )

  const overflowBin = await execFileBuffer(
    process.execPath,
    ['-e', 'process.stdout.write(Buffer.alloc(4096, 65))'],
    { maxBuffer: 256 },
  )
  assert.equal(overflowBin.code, null)
  assert.ok(Buffer.isBuffer(overflowBin.stdout))
  assert.equal(overflowBin.maxBufferExceeded, true)
  assert.equal(overflowBin.timedOut, false)
  assert.equal(overflowBin.missing, false)
  assert.ok(overflowBin.stderr.length > 0)
  assert.throws(
    () => requireOk(overflowBin, { command: 'node' }),
    (err) => err instanceof CmError && err.code === ERR.PAYLOAD_TOO_LARGE,
  )
})
