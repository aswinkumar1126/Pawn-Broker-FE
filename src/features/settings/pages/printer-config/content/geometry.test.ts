import { expect, it } from 'vitest'
import { newLayer, resize } from './templates'
import { alignment, anchors, moveItems, overflow, resolveLayout } from './geometry'

function sample() {
  const a = newLayer('Text', { y: 5, h: 6 })
  const b = newLayer('Field', { after: a.id, gap: 2, h: 8 })
  const c = newLayer('Line', { after: b.id, gap: 3 })
  return resolveLayout({ width: 80, height: 120, layers: [a, b, c] })
}
it('collapses hidden anchors, prevents cycles and stays independent of paint order', () => {
  const page = sample()
  const [a, b, c] = page.layers
  expect(c.y).toBe(24)
  expect(anchors(page, a.id)).toHaveLength(0)
  expect(anchors(page, b.id)).toEqual([a])
  const hidden = resolveLayout({ ...page, layers: [c, { ...b, hidden: true }, a] })
  expect(hidden.layers[0].y).toBe(14)
  const allHidden = resolveLayout({
    ...page,
    layers: [{ ...a, hidden: true }, { ...b, hidden: true }, c],
  })
  expect(allHidden.layers[2].y).toBe(5)
  expect(overflow({ ...page, height: 22 })).toBe(true)
})
it('preserves physical units and group spacing while scaling only on request', () => {
  const page = sample()
  const bigger = resize(page, 210, 297, false)
  expect(bigger.layers[1]).toEqual(page.layers[1])
  const moved = moveItems(page, page.layers, 2, 4)
  expect(moved.layers[2].y).toBe(28)
  const pair = moveItems(page, [page.layers[0], page.layers[2]], 2, 4)
  expect(pair.layers[2].y).toBe(28)
  const match = alignment(page, [page.layers[0]], -3.8, 0, 1)
  expect(match.x).toBe(0)
  expect(match.dx).toBe(-4)
})
