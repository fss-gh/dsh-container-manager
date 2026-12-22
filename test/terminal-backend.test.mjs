import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const source = readFileSync(new URL('../lib/terminal.js', import.meta.url), 'utf8')

test('Windows 终端用 podman exec -it 拿到真实 PTY', () => {
  assert.match(source, /spawn\('podman', \['exec', '-it', ref, shell\]/)
  assert.doesNotMatch(source, /spawn\('podman', \['exec', '-i', ref, shell\]/)
})

test('终端输入原样交给 PTY，不再预先改写回车', () => {
  assert.doesNotMatch(source, /enterAsNewline/)
  assert.match(source, /pendingInput\.push\(data\)/)
  assert.match(source, /child\.stdin\.write\(data\)/)
})