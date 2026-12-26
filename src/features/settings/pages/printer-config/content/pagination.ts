import { overflow } from './geometry'
import { hidden } from './visibility'
import type { Layer, Layout } from '../types'

const epsilon = 0.00001
const bottom = (layer: Layer) => layer.y + layer.h

// Follow IDs, not paint order. Include links through conditionally hidden groups.
function followers(page: Layout, anchor: Layer) {
  const ids = new Set([anchor.id])
  let previous = 0
  while (previous !== ids.size) {
    previous = ids.size
    for (const layer of page.layers)
      if (layer.after && ids.has(layer.after)) ids.add(layer.id)
  }
  ids.delete(anchor.id)
  return ids
}

// Input is the continuous resolved design. Only the output sheets get row ranges
// and page-local coordinates. An empty result means the design cannot fit.
export function paginate(page: Layout): Layout[] {
  if (!overflow(page)) return [page]
  const sheets: Layout[] = []
  const limit = page.height + epsilon
  let remaining = page.layers.filter((layer) => !hidden(layer))
  const tables = remaining
    .filter((layer) => layer.type === 'Dynamic table')
    .sort((a, b) => a.y - b.y)
  for (const original of tables) {
    const table = remaining.find((layer) => layer.id === original.id)
    if (!table?.range) continue
    const linked = followers(page, table)
    const following = remaining.filter((layer) => linked.has(layer.id))
    const nextTable = following
      .filter((l) => l.type === 'Dynamic table')
      .sort((a, b) => a.y - b.y)[0]
    const later = nextTable ? followers(page, nextTable) : new Set<string>()
    const tail = following.filter((l) => l !== nextTable && !later.has(l.id))
    const tailHeight = Math.max(0, ...tail.map((l) => bottom(l) - bottom(table)))
    const row = table.rowHeight ?? 6
    const total = table.totals === false ? 0 : row
    const minimum = 2 * row + total
    // Fixed items below the original table keep their exact Y on the final sheet.
    const fixed = remaining.filter(
      (l) => l !== table && !linked.has(l.id) && l.y >= table.y + minimum - epsilon,
    )
    const end = Math.min(page.height, ...fixed.map((l) => l.y))
    const lastLimit = end - tailHeight + epsilon
    if (bottom(table) <= lastLimit) continue
    if (minimum > lastLimit) return []
    const head = remaining.filter(
      (l) => l !== table && !linked.has(l.id) && !fixed.includes(l),
    )
    if (head.some((l) => bottom(l) > limit)) return []
    let y = table.y
    let start = 0
    const count = table.range.end
    let first = true
    const continuation = Math.min(4, Math.max(0, end - tailHeight - minimum))
    while (y + row * (count - start + 1) + total > lastLimit) {
      // Keep at least one detail with the totals, even if the remaining rows
      // alone would fill this sheet exactly.
      const capacity = Math.floor((limit - y) / row) - 1
      const take = Math.min(count - start - 1, Math.max(0, capacity))
      const layers = first ? [...head] : []
      if (take) {
        const part = {
          ...table,
          y,
          h: row * (take + 1),
          totals: false,
          range: { start, end: start + take },
        }
        layers.push(part)
      }
      if (!first && !take) return []
      if (layers.length)
        sheets.push({
          ...page,
          layers: layers.sort(
            (a, b) =>
              page.layers.findIndex((l) => l.id === a.id) -
              page.layers.findIndex((l) => l.id === b.id),
          ),
        })
      first = false
      start += take
      y = continuation
    }
    const last = {
      ...table,
      y,
      h: row * (count - start + 1) + total,
      range: { start, end: count },
    }
    const shift = bottom(last) - bottom(table)
    remaining = remaining
      .filter((l) => !head.includes(l))
      .map((l) => {
        if (l === table) return last
        return linked.has(l.id) ? { ...l, y: l.y + shift } : l
      })
  }
  if (remaining.some((l) => bottom(l) > limit)) return []
  return [...sheets, { ...page, layers: remaining }]
}
