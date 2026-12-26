import { it, expect } from 'vitest'
import { branches } from '@/app/demo'
import { layoutSchema } from '../types'
import { printFields } from './fields'
import { newLayer, jewelleryReceipt } from './templates'
import { resolveLayout, overflow } from './geometry'
import { tableData, tableRows } from './table'

const branch = branches[0]
const single = printFields(branch.loans[0], branch)
const multi = printFields(branch.loans[1], branch)

it('uses top offsets independent of element heights and paint order', () => {
  const company = newLayer('Field', { field: 'Company', y: 5, h: 9 })
  const cost = newLayer('Field', {
    field: 'Cost ID',
    after: company.id,
    fromTop: true,
    gap: 2,
  })
  const date = newLayer('Field', {
    field: 'Printed on',
    after: cost.id,
    fromTop: true,
    gap: 0,
  })
  const page = { width: 80, height: 100, layers: [date, company, cost] }
  expect(
    resolveLayout(layoutSchema.parse(page), single).layers.map((layer) => layer.y),
  ).toEqual([7, 5, 7])
  cost.hidden = true
  expect(resolveLayout(page, single).layers[0].y).toBe(7)
})

it('totals line weights once and counts every piece', () => {
  const model = tableData(newLayer('Dynamic table'), multi)
  expect(tableRows(model).at(-1)).toEqual(['Total', '4', '', '25.200'])
  expect(tableRows(model, false)).toHaveLength(4)
})

it('reflows the entire receipt as rows, totals and visibility change', () => {
  const page = layoutSchema.parse(jewelleryReceipt())
  function positions(data: typeof single) {
    const { layers } = resolveLayout(page, data)
    return ['Box', 'QR code', 'Authorized signature'].map(
      (key) => layers.find((l) => l.type === key || l.text === key)!.y,
    )
  }
  expect(positions(single)).toEqual([68, 85, 100])
  expect(positions(multi)).toEqual([80, 97, 112])
  expect(positions({ ...multi, jewelleryRows: [] })).toEqual([50, 67, 82])
  expect(positions({ ...multi, 'Receipt type': 'Amount' })).toEqual([50, 67, 82])
  expect(positions({ ...multi, 'Receipt type': 'Weight' }).slice(1)).toEqual([80, 95])
  const table = page.layers.find((layer) => layer.type === 'Dynamic table')!
  table.totals = false
  table.rowHeight = 5
  expect(positions(multi)).toEqual([70, 87, 102])
  expect(
    overflow(
      resolveLayout(page, {
        ...multi,
        jewelleryRows: Array(30).fill(multi.jewelleryRows[0]),
      }),
    ),
  ).toBe(true)
})
