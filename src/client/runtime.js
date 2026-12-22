import React from 'react'
import MESSAGES from '../client-messages.json' with { type: 'json' }

const rawH = React.createElement
function isEnglish() {
  const locale = String((typeof document !== 'undefined' && document.documentElement && document.documentElement.lang)
    || (typeof navigator !== 'undefined' && navigator.language) || 'zh-CN').toLowerCase()
  return locale.startsWith('en')
}

export const t = value => {
  if (!isEnglish() || typeof value !== 'string') return value
  return Object.hasOwn(MESSAGES, value) ? MESSAGES[value] : value
}
const translateChild = value => {
  if (Array.isArray(value)) return value.map(translateChild)
  return t(value)
}
export const h = (type, props, ...children) => {
  let nextProps = props
  if (props && typeof props === 'object') {
    nextProps = { ...props }
    for (const key of ['placeholder', 'title', 'aria-label', 'alt', 'label']) {
      if (typeof nextProps[key] === 'string') nextProps[key] = t(nextProps[key])
    }
  }
  return rawH(type, nextProps, ...children.map(translateChild))
}

export const API = '/api/container-manager'
export const PANEL_ID = 'containers'
export const REFRESH_MS = 4000



/* ───────────────────────── fetch ───────────────────────── */

export const baseHeaders = () => ({
  'x-cm-request': '1',
  'x-cm-principal': 'panel',
})

export async function jget(path, options = {}) {
  const res = await fetch(API + path, {
    credentials: 'same-origin',
    headers: baseHeaders(),
    ...(options && options.signal ? { signal: options.signal } : {}),
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok || body.ok === false) {
    const error = body && body.error ? body.error : {}
    const failure = new Error(error.message || ('HTTP ' + res.status))
    failure.code = error.code
    failure.hint = error.hint
    throw failure
  }
  return body.data
}

/**
 * 容器台里子组件拿不到主组件的 setState，但「有任务入队了」这件事
 * 得让地板上的任务抽屉自动弹出来。用一个小小的模块级钩子，主组件挂载时把它换成真的。
 */
export const JOB_SINK = { open: () => {} }

/** 长操作后端会返回 status=job；这里统一把「已入队」变成一句人话并弹出抽屉。 */
export function noteJobResult(result) {
  if (!result || result.status !== 'job' || !result.job) return null
  try { JOB_SINK.open() } catch { /* 抽屉没挂上也不影响主流程 */ }
  return result.message || ('已入队：' + (result.job.label || result.job.id))
}

export async function jpost(path, payload) {
  const res = await fetch(API + path, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { ...baseHeaders(), 'content-type': 'application/json' },
    body: JSON.stringify(payload ?? {}),
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok || body.ok === false) {
    const error = body && body.error ? body.error : {}
    const failure = new Error(error.message || ('HTTP ' + res.status))
    failure.code = error.code
    failure.hint = error.hint
    throw failure
  }
  return body.data
}
