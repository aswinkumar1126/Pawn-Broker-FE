import { linkSections } from './legacy'
import { expect, it } from 'vitest'
import { branches } from '@/app/demo'
import { printFields } from './fields'
import { resolveLayout } from './geometry'
import { hidden, matches, passes, receiptRule } from './visibility'
import { starter } from './templates'
import { profileSchema, type ReceiptType } from '../types'

const branch = branches[0]
const fields = printFields(branch.loans[0], branch)
function receipt(type: ReceiptType) {
  const layout = profileSchema.parse(starter('Loan receipt')).layout
  return resolveLayout(layout, { ...fields, 'Receipt type': type })
}
it.each([
  ['Both', 85, 7],
  ['Weight', 68, 4],
  ['Amount', 73, 3],
] as const)(
  'reflows %s before drawing and keeps the section internals aligned',
  (mode, qrY, count) => {
    const { layers } = receipt(mode)
    expect(layers.filter((layer) => layer.groupId && !hidden(layer))).toHaveLength(count)
    expect(layers.find((layer) => layer.type === 'QR code')?.y).toBe(qrY)
    expect(layers.find((layer) => layer.text === 'Authorized signature')?.y).toBe(
      qrY + 15,
    )
    if (mode === 'Amount') {
      expect(layers.find((layer) => layer.type === 'Box')?.y).toBe(56)
      expect(layers.find((layer) => layer.field === 'Amount')?.y).toBe(58)
    }
  },
)
it('combines numeric, text and presence checks with all and any', () => {
  const rule = receiptRule('Weight')
  rule.conditions = [
    { field: 'Weight', operator: 'Greater than', value: '10.20' },
    { field: 'Amount', operator: 'Equals', value: '82500' },
    { field: 'Customer', operator: 'Contains', value: 'RAO' },
  ]
  expect(passes({ ...rule, match: 'All' }, fields)).toBe(true)
  rule.conditions.push({ field: 'Branch', operator: 'Is empty', value: '' })
  expect(passes({ ...rule, match: 'All' }, fields)).toBe(false)
  expect(passes(rule, fields)).toBe(true)
  expect(
    matches(
      { field: 'Amount', operator: 'Is present', value: '' },
      { ...fields, Amount: '0' },
    ),
  ).toBe(true)
})
it('applies element and group rules together, respects reserved space and restores hidden rows', () => {
  const page = receipt('Both')
  const section = page.groups![1]
  section.rule!.collapse = false
  const amount = page.layers.find((item) => item.field === 'Amount')!
  amount.rule = receiptRule('Weight')
  const weightOnly = resolveLayout(page, { ...fields, 'Receipt type': 'Weight' })
  expect(weightOnly.layers.find((item) => item.type === 'QR code')?.y).toBe(85)
  expect(hidden(weightOnly.layers.find((item) => item.id === amount.id)!)).toBe(true)
  const amountOnly = resolveLayout(weightOnly, { ...fields, 'Receipt type': 'Amount' })
  expect(hidden(amountOnly.layers.find((item) => item.id === amount.id)!)).toBe(true)
  expect(hidden(amountOnly.layers.find((item) => item.type === 'Box')!)).toBe(false)
  const both = resolveLayout(amountOnly, fields)
  expect(both.layers.every((item) => !hidden(item))).toBe(true)
})

it('links older receipts without moving visible rows or replacing captions', () => {
  const old = starter('Loan receipt').layout
  delete old.groups
  for (const item of old.layers) {
    delete item.groupId
    delete item.after
    delete item.gap
  }
  old.layers.find((layer) => layer.text === 'Loan amount')!.text = 'Principal'
  const linked = linkSections(old)
  expect(linked.groups).toHaveLength(2)
  expect(resolveLayout(linked, fields).layers.map((item) => item.y)).toEqual(
    old.layers.map((item) => item.y),
  )
  expect(
    resolveLayout(linked, { ...fields, 'Receipt type': 'Amount' }).layers.find(
      (item) => item.text === 'Principal',
    )?.y,
  ).toBe(59)
  expect(old.groups).toBeUndefined()
})
