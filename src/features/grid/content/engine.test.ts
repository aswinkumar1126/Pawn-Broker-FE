import { expect, it } from 'vitest'
import { calculate, clipboardText, readPath, totals, matches } from './engine'
import { canShowColumn } from '../constants/access'
import type { Formula, Group } from '../types'

const row = {
  amount: 82500,
  weight: 18.35,
  customer: { label: 'Ananya Rao' },
  status: 'Active',
}
const read = (key: string) => readPath(row, key)
it('combines nested alternatives with numeric comparisons', () => {
  const filter: Group = {
    join: 'AND',
    items: [
      { field: 'amount', op: 'greater than', value: '50000' },
      {
        join: 'OR',
        items: [
          { field: 'status', op: 'equals', value: 'Pending' },
          { field: 'customer.label', op: 'contains', value: 'rao' },
        ],
      },
    ],
  }
  expect(matches(filter, read)).toBe(true)
  expect(matches(filter, (key) => (key === 'amount' ? 100 : read(key)))).toBe(false)
  expect(read('constructor.name')).toBeUndefined()
})
it('uses decimal arithmetic and handles undefined ratios', () => {
  const formula: Formula = {
    id: 'calc-rate',
    label: 'Rate',
    left: 'amount',
    operation: '÷',
    right: 'weight',
    constant: '',
    digits: 2,
  }
  expect(calculate(formula, read)).toBe(4495.91)
  expect(calculate({ ...formula, right: '', constant: '0' }, read)).toBeNull()
  expect(
    calculate({ ...formula, operation: '% of', right: '', constant: '12.5' }, read),
  ).toBe(10312.5)
  expect(totals([0.1, 0.2])).toEqual({ sum: 0.3, average: 0.15 })
})
it('preserves spreadsheet boundaries and protects pasted text', () => {
  expect(
    clipboardText([
      ['=1+2', 'A\tB'],
      ['hello\nthere', -42],
    ]),
  ).toBe("'=1+2\tA B\nhello there\t-42")
})
it('denies restricted grid fields to unrecognized roles', () => {
  expect(canShowColumn('amount', 'Viewer')).toBe(false)
  expect(canShowColumn('customer.phone', 'Viewer')).toBe(false)
  expect(canShowColumn('reference', 'Viewer')).toBe(true)
  expect(canShowColumn('amount', 'Branch manager')).toBe(true)
})
