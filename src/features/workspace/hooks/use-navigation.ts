import { useLocation, useNavigate } from '@tanstack/react-router'
import { useWorkspace } from '@/app/workspace'
import type { TabId } from '../types'
import { isPage, recordFor, customerFor, closeTargets } from '../content/tabs'
import { useTabs } from './use-tabs'

export function useTabId(): TabId {
  const { pathname, hash } = useLocation()
  const branch = useWorkspace((s) => s.branch)
  if (pathname === '/loans' && recordFor(hash, branch)) return hash as TabId
  if (pathname === '/customers' && customerFor(hash, branch)) return hash as TabId
  return isPage(pathname) ? pathname : '/'
}

export function useTabNavigation() {
  const active = useTabId()
  const navigate = useNavigate()
  function go(id: TabId) {
    useWorkspace.getState().open(null)
    useTabs.setState({ switcher: false })
    if (id === active) return
    void navigate(
      isPage(id)
        ? { to: id, hash: '' }
        : {
            to: id.startsWith('customer:') ? '/customers' : '/loans',
            hash: id,
            hashScrollIntoView: false,
          },
    )
  }
  function travel(direction: number) {
    const { cursor, trail } = useTabs.getState()
    const next = cursor + direction
    if (trail[next]) {
      useTabs.setState({ cursor: next })
      go(trail[next])
    }
  }
  function cycle(offset: number) {
    const { tabs } = useTabs.getState()
    const index = tabs.findIndex((t) => t.id === active)
    if (tabs.length) go(tabs[(index + offset + tabs.length) % tabs.length].id)
  }
  function remove(ids: TabId[], confirmed = false) {
    const { tabs, dirty, recent } = useTabs.getState()
    if (!ids.length) return
    if (!confirmed && ids.some((id) => dirty.includes(id))) {
      useTabs.setState({ confirm: ids, switcher: false })
      return
    }
    const remaining = tabs.filter((t) => !ids.includes(t.id))
    const next =
      recent.find((id) => remaining.some((t) => t.id === id)) ?? remaining[0]?.id ?? '/'
    if (ids.includes(active)) go(next)
    useTabs.getState().remove(ids)
    if (next === active && ids.includes(active)) useTabs.getState().visit(active)
  }
  function close(id: TabId, scope: 'one' | 'others' | 'right' = 'one') {
    remove(closeTargets(useTabs.getState().tabs, id, scope))
  }
  function reopen() {
    const id = useTabs.getState().closed[0]
    if (id) go(id)
  }
  return { active, go, travel, cycle, remove, close, reopen }
}
