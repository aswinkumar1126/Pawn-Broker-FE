import { passes, ruleTargets } from './conditions'
import { tableHeight, tableData } from './table'
import type { Fields, Layer, Layout, Visibility } from '../types'
export { matches, passes } from './conditions'

// Visibility is derived from the current record. Never overwrite the manual hide flag.
export function evaluate(page: Layout, fields: Fields): Layout {
  const groups = new Map(page.groups?.map((group) => [group.id, group.rule]))
  const layers = page.layers.map((layer) => {
    const group = layer.groupId ? groups.get(layer.groupId) : undefined
    const failed = [group, layer.rule].filter((rule) => !passes(rule, fields))
    const excluded: Layer['excluded'] = failed.length
      ? failed.some((rule) => rule?.collapse)
        ? 'collapse'
        : 'reserve'
      : undefined
    if (layer.type === 'Dynamic table') {
      const { data, columns } = tableData(layer, fields)
      const count = columns.length ? data.length : 0
      return {
        ...layer,
        h: tableHeight(layer, count),
        range: { start: 0, end: count },
        excluded: count ? excluded : ('collapse' as const),
      }
    }
    return { ...layer, excluded }
  })
  return { ...page, layers }
}
export const hidden = (item: Layer) => item.hidden || !!item.excluded
export const collapsed = (item: Layer) => item.hidden || item.excluded === 'collapse'

export function receiptRule(section: 'Weight' | 'Amount'): Visibility {
  return {
    collapse: true,
    match: 'Any',
    conditions: [section, 'Both'].map((value) => ({
      field: 'Receipt type',
      operator: 'Equals',
      value,
    })),
  }
}

export function usesReceiptType(page: Layout) {
  return (
    page.layers.some(
      (item) =>
        item.type !== 'Text' &&
        ['Field', 'QR code', 'Barcode'].includes(item.type) &&
        item.field === 'Receipt type',
    ) ||
    ruleTargets(page).some((item) =>
      item.rule?.conditions.some((c) => c.field === 'Receipt type'),
    )
  )
}
