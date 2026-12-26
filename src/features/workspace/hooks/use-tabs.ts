import { discardDraft } from '@/features/smart-form/api/session'
import { create } from 'zustand'
import { useWorkspace } from '@/app/workspace'
import { loadTabs, saveTabs, rememberEnabled, tabsEnabled } from '../api/tab-session'
import { reorder, recordId } from '../content/tabs'
import type { TabId, TabSession } from '../types'
import { historyLimit } from '../constants/tabs'

type State = TabSession & {
  enabled: boolean
  focus: boolean
  dirty: TabId[]
  split?: TabId
  mounted: TabId[]
  trail: TabId[]
  cursor: number
  switcher: boolean
  confirm: TabId[]
  visit: (id: TabId) => void
  togglePin: (id: TabId) => void
  mark: (id: TabId, dirty: boolean) => void
  move: (from: TabId, to: TabId) => void
  remove: (ids: TabId[]) => void
  setEnabled: (value: boolean) => void
}
function initial() {
  return {
    split: undefined,
    ...loadTabs(useWorkspace.getState().branch),
    dirty: [],
    mounted: [],
    trail: [],
    cursor: -1,
    switcher: false,
    confirm: [],
    focus: false,
  }
}
export const useTabs = create<State>((set, get) => ({
  ...initial(),
  enabled: tabsEnabled(),
  visit(id) {
    const { tabs, closed, recent, mounted, trail, cursor, enabled } = get()
    const next =
      trail[cursor] === id
        ? trail
        : [...trail.slice(0, cursor + 1), id].slice(-historyLimit)
    set({
      split:
        get().split === id &&
        trail[cursor] !== id &&
        tabs.some((t) => t.id === trail[cursor])
          ? trail[cursor]
          : get().split,
      tabs: tabs.some((t) => t.id === id) ? tabs : [...tabs, { id, pinned: false }],
      mounted: !enabled ? [id] : mounted.includes(id) ? mounted : [...mounted, id],
      closed: closed.filter((key) => key !== id),
      recent: [id, ...recent.filter((key) => key !== id)].slice(0, historyLimit),
      trail: next,
      cursor: next === trail ? cursor : next.length - 1,
      switcher: false,
    })
  },
  togglePin(id) {
    set({
      tabs: get()
        .tabs.map((t) => (t.id === id ? { ...t, pinned: !t.pinned } : t))
        .sort((a, b) => Number(b.pinned) - Number(a.pinned)),
    })
  },
  mark(id, dirty) {
    const prev = get().dirty
    if (prev.includes(id) !== dirty)
      set({ dirty: dirty ? [...prev, id] : prev.filter((key) => key !== id) })
  },
  move(from, to) {
    set({ tabs: reorder(get().tabs, from, to) })
  },
  remove(ids) {
    ids.forEach((id) => discardDraft(useWorkspace.getState().branch.costId, id))
    const { tabs, closed, dirty, mounted, split } = get()
    const keep = (id: TabId) => !ids.includes(id)
    set({
      split: split && ids.includes(split) ? undefined : split,
      tabs: tabs.filter((t) => keep(t.id)),
      closed: [...ids, ...closed.filter(keep)].slice(0, historyLimit),
      dirty: dirty.filter(keep),
      mounted: mounted.filter(keep),
      confirm: [],
    })
  },
  setEnabled(enabled) {
    rememberEnabled(enabled)
    const { trail, cursor, mounted } = get()
    set({
      enabled,
      split: undefined,
      focus: false,
      switcher: false,
      mounted: enabled ? mounted : mounted.filter((id) => id === trail[cursor]),
    })
  },
}))
useTabs.subscribe((state, prev) => {
  if (
    state.tabs !== prev.tabs ||
    state.closed !== prev.closed ||
    state.recent !== prev.recent
  )
    saveTabs(useWorkspace.getState().branch, state)
})
useWorkspace.subscribe((next, prev) => {
  if (next.branch !== prev.branch) useTabs.setState(initial())
  else if (next.panel === 'record' && next.record && next !== prev) {
    const id = recordId(next.record.reference)
    useTabs.setState((s) => ({
      recent: [id, ...s.recent.filter((key) => key !== id)].slice(0, historyLimit),
    }))
  }
})
