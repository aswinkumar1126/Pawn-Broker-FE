import { hidden, collapsed, evaluate } from './visibility'
import type { Layer, Layout, Fields } from '../types'
import { fit } from './templates'

export type Box = Pick<Layer, 'x' | 'y' | 'w' | 'h'>
export type Alignment = 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom'

export function bounds(items: Box[]): Box {
  const x = Math.min(...items.map((i) => i.x)),
    y = Math.min(...items.map((i) => i.y))
  return {
    x,
    y,
    w: Math.max(...items.map((i) => i.x + i.w)) - x,
    h: Math.max(...items.map((i) => i.y + i.h)) - y,
  }
}

// If the whole chain is hidden, retain its first row as the collapse point.
export function spacingAnchor(page: Layout, item: Layer, retained = new Set<string>()) {
  let parent = page.layers.find((layer) => layer.id === item.after)
  const visited = new Set<string>()
  while (
    parent &&
    collapsed(parent) &&
    !retained.has(parent.id) &&
    parent.after &&
    !visited.has(parent.id)
  ) {
    visited.add(parent.id)
    const after = parent.after
    const next = page.layers.find((layer) => layer.id === after)
    if (!next) break
    parent = next
  }
  return parent
}

// Anchors are independent of paint order. A hidden run consumes no space.
export function resolveLayout(source: Layout, fields?: Fields): Layout {
  const page = fields ? evaluate(source, fields) : source
  // A hidden row leader still positions its visible same-line siblings.
  const retained = new Set<string>()
  const byId = new Map(page.layers.map((layer) => [layer.id, layer]))
  for (const layer of page.layers) {
    if (collapsed(layer)) continue
    let cursor: Layer | undefined = layer
    while (
      cursor?.fromTop &&
      cursor.after &&
      !cursor.gap &&
      !retained.has(cursor.after)
    ) {
      retained.add(cursor.after)
      cursor = byId.get(cursor.after)
    }
  }
  const resolved = new Map<string, Layer>()
  function resolve(item: Layer): Layer {
    const cached = resolved.get(item.id)
    if (cached) return cached
    resolved.set(item.id, item)
    const parent = spacingAnchor(page, item, retained)
    if (!parent) return item
    const visible = resolve(parent)
    const skip = collapsed(visible) && !retained.has(visible.id)
    const gap = collapsed(item) && !retained.has(item.id) ? 0 : (item.gap ?? 0)
    const top = item.fromTop && visible.type !== 'Dynamic table'
    const y = skip ? visible.y : visible.y + (top ? 0 : visible.h) + gap
    const result = { ...item, y }
    resolved.set(item.id, result)
    return result
  }
  return { ...page, layers: page.layers.map(resolve) }
}

export function anchors(page: Layout, id: string) {
  const excluded = new Set([id])
  // Exclude all descendants to prevent cycles even after reordering layers.
  for (let before = 0; before !== excluded.size;) {
    before = excluded.size
    for (const item of page.layers)
      if (item.after && excluded.has(item.after)) excluded.add(item.id)
  }
  return page.layers.filter((item) => !excluded.has(item.id))
}

export function overflow(page: Layout) {
  return page.layers.some((l) => !hidden(l) && l.y + l.h > page.height + 0.00001)
}

export function moveItems(page: Layout, items: Layer[], dx: number, dy: number) {
  const group = bounds(items)
  const byId = new Map(page.layers.map((layer) => [layer.id, layer]))
  function followsSelection(layer: Layer) {
    const visited = new Set<string>()
    let cursor = layer
    while (cursor.after && !visited.has(cursor.after)) {
      visited.add(cursor.after)
      const parent = byId.get(cursor.after)
      if (!parent) break
      if (items.includes(parent)) return true
      cursor = parent
    }
    return false
  }
  const x = Math.max(-group.x, Math.min(dx, page.width - group.x - group.w))
  const y =
    group.y + group.h > page.height &&
    items.some((item) => item.after || item.type === 'Dynamic table')
      ? Math.max(
          -group.y,
          Math.min(
            dy,
            items.every((item) => item.after) ? page.height : page.height - group.y,
          ),
        )
      : Math.max(-group.y, Math.min(dy, page.height - group.y - group.h))
  return resolveLayout({
    ...page,
    layers: page.layers.map((layer) => {
      if (!items.includes(layer)) return layer
      if (!layer.after) return { ...layer, x: layer.x + x, y: layer.y + y }
      // Move linked descendants only once when their parent is also selected.
      const follows = followsSelection(layer)
      return {
        ...layer,
        x: layer.x + x,
        gap: Math.max(0, (layer.gap ?? 0) + (follows ? 0 : y)),
      }
    }),
  })
}

export function alignItems(page: Layout, items: Layer[], mode: Alignment) {
  const b = bounds(items)
  const layers = page.layers.map((item) => {
    if (!items.includes(item)) return item
    const x = { left: b.x, center: b.x + (b.w - item.w) / 2, right: b.x + b.w - item.w }
    const y = { top: b.y, middle: b.y + (b.h - item.h) / 2, bottom: b.y + b.h - item.h }
    if (mode === 'left' || mode === 'center' || mode === 'right')
      return { ...item, x: x[mode] }
    return { ...item, y: y[mode], after: undefined, gap: undefined }
  })
  return resolveLayout({ ...page, layers })
}

function closest(origin: number, length: number, targets: number[], tolerance: number) {
  let distance = tolerance,
    shift = 0,
    line: number | undefined
  for (const point of [origin, origin + length / 2, origin + length]) {
    for (const target of targets) {
      const delta = target - point
      if (Math.abs(delta) < distance) {
        distance = Math.abs(delta)
        shift = delta
        line = target
      }
    }
  }
  return { shift, line }
}

export function alignment(
  page: Layout,
  items: Layer[],
  dx: number,
  dy: number,
  tolerance: number,
) {
  const group = bounds(items)
  const rest = page.layers.filter((l) => !hidden(l) && !items.includes(l))
  const horizontal = [
    0,
    page.width / 2,
    page.width,
    ...rest.flatMap((l) => [l.x, l.x + l.w / 2, l.x + l.w]),
  ]
  const vertical = [
    0,
    page.height / 2,
    page.height,
    ...rest.flatMap((l) => [l.y, l.y + l.h / 2, l.y + l.h]),
  ]
  const x = closest(group.x + dx, group.w, horizontal, tolerance)
  const y = closest(group.y + dy, group.h, vertical, tolerance)
  return { dx: dx + x.shift, dy: dy + y.shift, x: x.line, y: y.line }
}

export function resizeItem(page: Layout, item: Layer, dx: number, dy: number) {
  const changed = fit(
    {
      ...item,
      w: Math.min(page.width - item.x, item.w + dx),
      h:
        item.type === 'Dynamic table'
          ? item.h
          : Math.min(page.height - (item.after ? 0 : item.y), item.h + dy),
    },
    page,
  )
  return resolveLayout({
    ...page,
    layers: page.layers.map((layer) => (layer === item ? changed : layer)),
  })
}
