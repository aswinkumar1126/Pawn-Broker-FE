import { expect, it } from 'vitest'
import { branches } from '@/app/demo'
import { printFields } from './fields'
import { layoutSchema, type Visibility } from '../types'
import { customInputs } from './conditions'
import { resolveLayout } from './geometry'
import { jewelleryReceipt, newLayer } from './templates'
import { hidden, usesReceiptType } from './visibility'
import { tableData, tableRows, columnsFor } from './table'

const fields = printFields(branches[0].loans[0], branches[0])
const rule: Visibility = {
  match: 'All',
  collapse: true,
  conditions: [
    { field: 'Custom input', key: 'Copy', operator: 'Equals', value: 'Staff' },
    { field: 'Receipt type', operator: 'Equals', value: 'Both' },
  ],
}
it('binds named data, shares visible width and sums only selected columns', () => {
  const page = layoutSchema.parse({
    width: 80,
    height: 120,
    layers: [
      newLayer('Dynamic table', {
        source: 'Fees',
        columns: [
          {
            key: 'fee',
            heading: 'Cost',
            align: 'right',
            width: 1,
            sum: true,
            decimals: 2,
          },
          { key: 'code', heading: 'Code', align: 'center', width: 3, rule },
          { key: 'description', heading: 'Service', align: 'left', width: 1 },
        ],
      }),
    ],
  })
  const sample = {
    ...fields,
    tables: {
      Fees: [
        { fee: 0.1, code: 1, description: 'Bag' },
        { fee: '0.20', code: 2, description: 'Label' },
      ],
    },
  }
  expect([...customInputs(page).keys()]).toEqual(['Copy'])
  expect(usesReceiptType(page)).toBe(true)
  const table = page.layers[0]
  const model = tableData(table, sample)
  expect(model.columns.map((c) => c.mm)).toEqual([35, 35])
  expect(tableRows(model)).toEqual([
    ['Cost', 'Service'],
    ['0.10', 'Bag'],
    ['0.20', 'Label'],
    ['0.30', 'Total'],
  ])
  const staff = tableData(table, { ...sample, inputs: { Copy: 'Staff' } })
  expect(staff.columns.map((c) => c.mm)).toEqual([14, 42, 14])
  expect(tableRows(staff)[1]).toEqual(['0.10', '1', 'Bag'])
})
it('collapses a table with no visible columns and restores linked elements', () => {
  const page = jewelleryReceipt()
  const table = page.layers.find((l) => l.type === 'Dynamic table')!
  table.source = 'Payments'
  table.columns = columnsFor(fields, 'Payments').map((c) => ({ ...c, rule }))
  const first = resolveLayout(page, fields)
  expect(hidden(first.layers.find((l) => l.id === table.id)!)).toBe(true)
  expect(first.layers.find((l) => l.type === 'Box')?.y).toBe(50)
  const second = resolveLayout(first, { ...fields, inputs: { Copy: 'Staff' } })
  expect(second.layers.find((l) => l.type === 'Box')?.y).toBe(74)
})
it('loads existing jewellery templates with the original data and dimensions', () => {
  const old = { ...newLayer('Dynamic table'), type: 'Jewellery table' }
  const table = layoutSchema.parse({ width: 80, height: 120, layers: [old] }).layers[0]
  expect(table.type).toBe('Dynamic table')
  expect(tableRows(tableData(table, fields))[1]).toEqual(['Chain', '1', '22K', '18.350'])
})
