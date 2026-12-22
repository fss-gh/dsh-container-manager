/**
 * 按路径自身的形态选 posix / win32 规则。
 *
 * 预览命令、纯函数测试可能拿到 `/opt/...` 这样的 POSIX 路径，而宿主是 Windows；
 * 直接用 node:path 会把根解析成 `C:\opt\...` 并改变展示结果。真实宿主路径
 * （`C:\...`、UNC）仍走 win32。
 */

import path from 'node:path'

const WINDOWS_DRIVE_RE = /^[A-Za-z]:/
const WINDOWS_UNC_RE = /^\\\\/

export function isWindowsPath(value) {
  return typeof value === 'string' && (WINDOWS_DRIVE_RE.test(value) || WINDOWS_UNC_RE.test(value))
}

export function isPosixPath(value) {
  return typeof value === 'string' && value.startsWith('/') && !isWindowsPath(value)
}

export function pathModuleFor(value, fallbackPlatform = process.platform) {
  if (isWindowsPath(value)) return path.win32
  if (isPosixPath(value)) return path.posix
  return fallbackPlatform === 'win32' ? path.win32 : path.posix
}

export function isAbsolutePath(value) {
  if (typeof value !== 'string' || !value) return false
  return path.win32.isAbsolute(value) || path.posix.isAbsolute(value)
}

export function joinPath(base, ...parts) {
  return pathModuleFor(base).join(base, ...parts)
}

export function resolvePath(base, value) {
  const module = pathModuleFor(base)
  return value === undefined ? module.resolve(base || '.') : module.resolve(base || '.', value)
}

export function dirnamePath(value) {
  return pathModuleFor(value).dirname(value)
}

export function basenamePath(value) {
  return pathModuleFor(value).basename(value)
}

export function sepFor(value) {
  return pathModuleFor(value).sep
}
