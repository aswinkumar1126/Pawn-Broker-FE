import {
  destinations,
  sections,
  pageIcons,
  type Destination,
} from '@/components/app-shell/navigation'
import { FileText, Layers, UserRound } from 'lucide-react'
import type { TabId, Tab } from '../types'
import type { Branch } from '@/app/demo'

export function isPage(id: string): id is Destination {
  return Object.hasOwn(destinations, id)
}
export function recordId(reference: string): TabId {
  return `record:${reference}`
}
export function recordFor(id: string, branch: Branch) {
  return branch.loans.find((loan) => recordId(loan.reference) === id)
}
export function customerId(id: string): TabId {
  return `customer:${id}`
}
/** The branch keeps one customer on each loan, so the loan also identifies the customer. */
export function customerFor(id: string, branch: Branch) {
  return branch.loans.find((loan) => customerId(loan.customer.id) === id)
}
export function titleOf(id: TabId) {
  return isPage(id) ? destinations[id] : id.slice(id.indexOf(':') + 1)
}
export function iconOf(id: TabId) {
  if (!isPage(id)) return id.startsWith('customer:') ? UserRound : FileText
  return pageIcons[id] ?? sections.find((s) => s.paths.includes(id))?.icon ?? Layers
}
export function reorder(tabs: Tab[], from: TabId, to: TabId) {
  const source = tabs.findIndex((t) => t.id === from)
  const target = tabs.findIndex((t) => t.id === to)
  if (source < 0 || target < 0 || tabs[source].pinned !== tabs[target].pinned) return tabs
  const next = [...tabs]
  next.splice(target, 0, ...next.splice(source, 1))
  return next
}
export function closeTargets(tabs: Tab[], id: TabId, scope: 'one' | 'others' | 'right') {
  const index = tabs.findIndex((tab) => tab.id === id)
  if (index < 0) return []
  return tabs
    .filter(
      (tab, i) =>
        !tab.pinned &&
        (scope === 'one' ? i === index : scope === 'right' ? i > index : i !== index),
    )
    .map((tab) => tab.id)
}
