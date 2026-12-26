import { storagePrefix } from '@/app/storage'
import type { Branch } from '@/app/demo'
import type { TabSession, TabId } from '../types'
import { isPage, recordFor, customerFor } from '../content/tabs'
import { historyLimit } from '../constants/tabs'
import { z } from 'zod'

const key = (branch: Branch) => storagePrefix + 'tabs.v1.' + branch.costId
const enabledKey = storagePrefix + 'showTabs'

export function tabsEnabled() {
  try {
    return localStorage.getItem(enabledKey) !== 'false'
  } catch {
    return true
  }
}
export function rememberEnabled(enabled: boolean) {
  try {
    localStorage.setItem(enabledKey, String(enabled))
  } catch {
    /* Session only. */
  }
}
export function loadTabs(branch: Branch): TabSession {
  const id = z.custom<TabId>(
    (v) =>
      typeof v === 'string' &&
      (isPage(v) || !!recordFor(v, branch) || !!customerFor(v, branch)),
  )
  const schema = z.object({
    tabs: z.array(z.object({ id, pinned: z.boolean() })),
    closed: z.array(id).max(historyLimit),
    recent: z.array(id).max(historyLimit),
  })
  try {
    const saved = schema.parse(JSON.parse(sessionStorage.getItem(key(branch)) ?? 'null'))
    if (new Set(saved.tabs.map((t) => t.id)).size === saved.tabs.length) return saved
  } catch {
    /* Ignore invalid or unavailable browser storage. */
  }
  return { tabs: [], closed: [], recent: [] }
}
export function saveTabs(branch: Branch, { tabs, closed, recent }: TabSession) {
  try {
    sessionStorage.setItem(key(branch), JSON.stringify({ tabs, closed, recent }))
  } catch {
    /* Keep open tabs in memory. */
  }
}
