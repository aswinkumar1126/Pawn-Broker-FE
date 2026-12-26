import { expect, it } from 'vitest'
import { items } from '../pages/item/content/master'
import { periods } from '../pages/period/content/master'
import { ranges } from '../pages/appraisal-range/content/master'
import { exampleAllowance } from '../pages/appraisal-range/content/allowance'
import { prepare, initialDraft } from './model'

it('only submits editable keys and preserves a fixed unit', () => {
  const draft = initialDraft(items, {
    id: '1',
    active: false,
    itemName: 'Chain',
    unit: 'GRAM',
    dispOrder: 0,
    createdTime: '2026-01-01',
  })
  expect(prepare(items, { ...draft, active: 'true', itemName: ' Chain ' }).data).toEqual({
    itemName: 'Chain',
    unit: 'GRAM',
    dispOrder: 0,
  })
})
it('enforces whole days and annual percentage bounds', () => {
  const values = { periodName: 'Long', days: '3650', annualInterestRate: '99.9999' }
  expect(prepare(periods, values).errors).toEqual({})
  expect(
    Object.keys(
      prepare(periods, { ...values, days: '1.5', annualInterestRate: '100.0001' }).errors,
    ),
  ).toEqual(['days', 'annualInterestRate'])
})
const band = {
  itemId: '1',
  periodId: '2',
  fromRange: '10',
  toRange: '20',
  advancePercentage: '70',
  effectiveFrom: '2026-01-01',
  effectiveTo: '',
}
it('serializes open ends and rejects equal or reversed boundaries', () => {
  expect(prepare(ranges, { ...band, toRange: '' }).data).toMatchObject({
    toRange: null,
    effectiveTo: null,
  })
  expect(
    prepare(ranges, { ...band, toRange: '10', effectiveTo: '2025-01-01' }).errors,
  ).toMatchObject({ effectiveTo: expect.any(String), toRange: expect.any(String) })
})
it('excludes the upper amount and rounds each example down to paise', () => {
  expect(exampleAllowance('10', band)).toBe('7.00')
  expect(exampleAllowance('19.99', band)).toBe('13.99')
  expect(exampleAllowance('20', band)).toBeUndefined()
  expect(exampleAllowance('20', { ...band, toRange: '' })).toBe('14.00')
})
