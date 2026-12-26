import { expect, it } from 'vitest'
import { branches } from '@/app/demo'
import { layoutSchema, type Visibility } from '../types'
import { printFields } from './fields'
import { matches, passes, customInputs } from './conditions'
import { resolveLayout } from './geometry'
import { jewelleryReceipt } from './templates'

const branch = branches[0]
const loan = {
  ...branch.loans[1],
  printValues: { 'Copy type': 'Customer', 'Days overdue': '12' },
}
const fields = printFields(loan, branch)
const rule: Visibility = {
  hideWhenMatched: true,
  match: 'All',
  collapse: true,
  conditions: [
    { field: 'Custom input', key: 'Copy type', operator: 'Equals', value: 'customer' },
    { field: 'Custom input', key: 'Days overdue', operator: 'At least', value: '12' },
    { field: 'Total pieces', operator: 'At most', value: '4' },
    { field: 'Jewellery rows', operator: 'Equals', value: '3' },
    { field: 'KYC status', operator: 'Starts with', value: 'pen' },
    { field: 'Loan number', operator: 'Ends with', value: '47' },
    { field: 'Customer', operator: 'Does not contain', value: 'Meera' },
  ],
}
it('combines custom data with record fields and inverts the complete match', () => {
  expect(passes(rule, fields)).toBe(false)
  const staff = printFields(loan, branch, new Date(), 'Both', { 'Copy type': 'Staff' })
  expect(passes(rule, staff)).toBe(true)
  expect(passes({ ...rule, match: 'Any' }, staff)).toBe(false)
  expect(
    matches({ ...rule.conditions[0], key: 'constructor', operator: 'Is empty' }, fields),
  ).toBe(true)
})
it('shares inputs between a saved group and element and collapses relative links', () => {
  const page = jewelleryReceipt()
  page.groups![0].rule = rule
  page.layers[0].rule = rule
  const saved = layoutSchema.parse(page)
  expect([...customInputs(saved).keys()]).toEqual(['Copy type', 'Days overdue'])
  const qr = (inputs: Record<string, string>) =>
    resolveLayout(saved, { ...fields, inputs }).layers.find((l) => l.type === 'QR code')!
      .y
  expect(qr(fields.inputs)).toBe(67)
  expect(qr({ ...fields.inputs, 'Copy type': 'Staff' })).toBe(97)
})
