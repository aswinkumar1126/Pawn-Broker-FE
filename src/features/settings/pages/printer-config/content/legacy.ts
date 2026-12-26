import type { Layer, Layout } from '../types'
import { receiptRule } from './visibility'

// Only offer the migration when the old starter's section boundaries are unambiguous.
export function legacySections(page: Layout) {
  if (
    page.groups?.length ||
    page.layers.some((item) => item.rule || item.after || item.groupId)
  )
    return
  const fields = page.layers.filter((item) => item.type === 'Field')
  function unique(key: Layer['field']) {
    const found = fields.filter((item) => item.field === key)
    if (found.length === 1) return found[0]
  }
  const jewellery = unique('Jewellery'),
    purity = unique('Purity'),
    weight = unique('Weight'),
    amount = unique('Amount')
  if (!jewellery || !purity || !weight || !amount) return
  const boxes = page.layers.filter(
    (item) =>
      item.type === 'Box' && item.y <= amount.y && item.y + item.h >= amount.y + amount.h,
  )
  if (boxes.length !== 1) return
  const box = boxes[0]
  function row(value: Layer) {
    return page.layers.filter(
      (layer) =>
        layer === value ||
        (layer.type === 'Text' &&
          Math.abs(layer.y - value.y) < 0.1 &&
          layer.x + layer.w <= value.x + 0.1),
    )
  }
  const purityRow = row(purity),
    weightRow = row(weight)
  const total = page.layers.filter(
    (layer) =>
      layer === box ||
      layer === amount ||
      (layer.type === 'Text' && layer.y >= box.y && layer.y + layer.h <= box.y + box.h),
  )
  if (purityRow.length !== 2 || weightRow.length !== 2 || total.length !== 3) return
  const below = page.layers.filter((item) => item.y >= box.y + box.h)
  const sections = [
    { members: purityRow, anchor: jewellery, section: 'Weight' },
    { members: weightRow, anchor: purity, section: 'Weight' },
    { members: total, anchor: weight, section: 'Amount' },
    { members: below, anchor: box, section: null },
  ] as const
  if (
    sections.some(({ members, anchor }) =>
      members.some((item) => item.locked || item.y + 0.001 < anchor.y + anchor.h),
    )
  )
    return
  return sections
}

export function linkSections(page: Layout) {
  const sections = legacySections(page)
  if (!sections) return page
  const ids = { Weight: crypto.randomUUID(), Amount: crypto.randomUUID() }
  const groups = (['Weight', 'Amount'] as const).map((section) => ({
    id: ids[section],
    name: section + ' section',
    rule: receiptRule(section),
  }))
  const layers = page.layers.map((item) => {
    const match = sections.find(({ members }) => members.includes(item))
    if (!match) return item
    const { anchor, section } = match
    return {
      ...item,
      after: anchor.id,
      gap: Math.max(0, item.y - anchor.y - anchor.h),
      groupId: section ? ids[section] : undefined,
    }
  })
  return { ...page, groups, layers }
}
