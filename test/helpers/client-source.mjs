import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const CLIENT_DIR = fileURLToPath(new URL('../../src/client', import.meta.url))

export function readClientFiles() {
  return readdirSync(CLIENT_DIR)
    .filter(name => name.endsWith('.js'))
    .sort()
    .map(name => ({ name, code: readFileSync(join(CLIENT_DIR, name), 'utf8').replace(/\r\n/g, '\n') }))
}

export function readClientSource() {
  return readClientFiles().map(file => file.code).join('\n')
}
