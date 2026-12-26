import { metrics, spans } from '../constants/options'
import type { Layout, Widget, Size } from '../types'
import type { WorkspaceOptions } from '@/theme/workspace'

export const standard: Widget[] = [
  'Portfolio',
  'Cash flow',
  'Loan status',
  'Recent loans',
]
export function createLayout(
  name: string,
  items: Widget[] = [...standard, 'Branch comparison', 'Targets'],
): Layout {
  return {
    name,
    items,
    sizes: {},
    metrics: metrics.slice(0, 4),
    labels: {},
    months: 6,
    compare: true,
    chart: 'Area',
    goals: {},
  }
}
export function sizeOf(layout: Layout, name: Widget): Size {
  const widths: Partial<Record<Widget, number>> = {
    'Cash flow': 7,
    'Loan status': 5,
    'Branch comparison': 6,
    Targets: 6,
    'Approval queue': 6,
    'Task inbox': 6,
  }
  return layout.sizes[name] ?? { span: widths[name] ?? 12, height: 0 }
}
export function resize(layout: Layout, widget: Widget, size: Size) {
  return { ...layout, sizes: { ...layout.sizes, [widget]: size } }
}
export function nearestSpan(value: number) {
  return spans.reduce((near, n) =>
    Math.abs(value - n) < Math.abs(value - near) ? n : near,
  )
}
export function move<T>(list: T[], i: number, to: number) {
  if (i === to || i < 0 || to < 0 || i >= list.length || to >= list.length) return list
  const next = [...list]
  next.splice(to, 0, ...next.splice(i, 1))
  return next
}
export function visibleItems(layout: Layout, options: WorkspaceOptions) {
  const items = layout.items.filter(
    (name) =>
      (name !== 'Targets' || options.dashboardTargets) &&
      (name !== 'Branch comparison' || options.dashboardBranches),
  )
  return items.length ? items : ['Portfolio' as const]
}
