import { test, expect } from 'vitest'
import { initial, validation, totalWeight, fields } from './schema'
import { editable } from '@/features/smart-form/content/engine'
import { calculate } from '@/features/productivity/content/calculate'
test('conditional payment references and precise weights', () => {
  const entry = initial('C-1')
  entry.pieces.push({ item: 'Ring', purity: '18K', gross: '1.002', deduction: '0.001' })
  expect(totalWeight(entry)).toBe('19.351')
  expect(validation.safeParse(entry).success).toBe(true)
  entry.payment = 'UPI'
  expect(validation.safeParse(entry).success).toBe(false)
  entry.reference = 'TX123'
  expect(validation.safeParse(entry).success).toBe(true)
  entry.pieces[0].deduction = '1.003'
  expect(totalWeight(entry)).toBeNull()
  expect(validation.safeParse(entry).success).toBe(false)
})
test('editing depends on mode and field permissions', () => {
  expect(editable(fields.rate, 'Create', 'Teller')).toBe(false)
  expect(editable(fields.rate, 'Edit', 'Branch manager')).toBe(true)
  expect(editable(fields.rate, 'Approval', 'Branch manager')).toBe(false)
})
test('calculator uses decimal values and a monthly simple rate', () => {
  expect(calculate('Simple interest', '82500', '1.5', '3')).toEqual({
    amount: '3712.50',
    total: '86212.50',
  })
  expect(calculate('Add', '0.1', '0.2', '')?.amount).toBe('0.3')
  expect(calculate('Divide', '1', '0', '')).toBeUndefined()
})
