import { expect, it } from 'vitest'
import { branches } from '@/app/demo'
import { printFields } from './fields'
import { overflow, resolveLayout } from './geometry'
import { paginate } from './pagination'
import { jewelleryReceipt, newLayer } from './templates'
import { tableData, tableRows } from './table'

const branch = branches[0]
const fields = printFields(branch.loans[3], branch)

it('repeats headers, preserves every row, and prints one grand total with the linked tail', () => {
  const layout = jewelleryReceipt()
  const resolved = resolveLayout(layout, fields)
  const pages = paginate(resolved)
  expect(pages).toHaveLength(3)
  const data: string[][] = []
  pages.forEach((page, index) => {
    expect(overflow(page)).toBe(false)
    const table = page.layers.find((l) => l.type === 'Dynamic table')!
    const rows = tableRows(tableData(table, fields), table.totals, table.range)
    expect(rows[0]).toEqual(['Item', 'Qty', 'Purity', 'Net (gm)'])
    expect(rows.length * 6).toBe(table.h)
    expect(page.layers.some((l) => l.type === 'Logo')).toBe(index === 0)
    expect(page.layers.some((l) => l.type === 'QR code')).toBe(index === 2)
    expect(page.layers.some((l) => l.type === 'Box')).toBe(index === 2)
    if (index === 2) {
      expect(rows.pop()).toEqual(['Total', '32', '', '32.500'])
      const box = page.layers.find((l) => l.type === 'Box')!
      expect(box.y).toBe(table.y + table.h + 4)
      expect(page.layers.find((l) => l.type === 'QR code')!.y).toBe(box.y + box.h + 4)
    }
    data.push(...rows.slice(1))
  })
  expect(data).toEqual(
    fields.jewelleryRows.map((row) => [row.item, '1', row.purity, row.weight.toFixed(3)]),
  )
  expect(resolved.layers.find((l) => l.type === 'Dynamic table')!.range).toEqual({
    start: 0,
    end: 32,
  })
})

it('handles exact fits, no totals, and a footer that forces one row onto another sheet', () => {
  const table = newLayer('Dynamic table', { y: 0, rowHeight: 5, totals: false })
  const tail = newLayer('Text', { after: table.id, gap: 2, h: 8 })
  const layout = { width: 80, height: 40, layers: [tail, table] }
  const plan = (count: number) =>
    paginate(
      resolveLayout(layout, {
        ...fields,
        jewelleryRows: fields.jewelleryRows.slice(0, count),
      }),
    )
  expect(plan(5)).toHaveLength(1)
  const pages = plan(6)
  expect(pages).toHaveLength(2)
  expect(pages[0].layers[0].range).toEqual({ start: 0, end: 5 })
  expect(pages[1].layers[0].y).toBe(16)
  expect(plan(0)).toHaveLength(1)
  tail.h = 35
  expect(plan(7)).toEqual([])
})

it('moves fixed content onto the last sheet and skips excluded sections', () => {
  const layout = jewelleryReceipt()
  layout.layers.push(newLayer('Text', { text: 'Office', y: 133, h: 5 }))
  const pages = paginate(resolveLayout(layout, { ...fields, 'Receipt type': 'Weight' }))
  expect(pages.length).toBeGreaterThan(1)
  expect(
    pages.slice(0, -1).every((p) => !p.layers.some((l) => l.text === 'Office')),
  ).toBe(true)
  expect(pages.at(-1)!.layers.find((l) => l.text === 'Office')?.y).toBe(133)
  expect(pages.at(-1)!.layers.some((l) => l.type === 'Box')).toBe(false)
  expect(
    paginate(resolveLayout(layout, { ...fields, 'Receipt type': 'Amount' })),
  ).toHaveLength(1)
})
