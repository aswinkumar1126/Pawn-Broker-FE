import { expect, it } from 'vitest'
import { netWeight, formatAmount } from './format'

it('subtracts weights without floating point drift', () => {
  expect(netWeight('0.3', '0.1')).toBe('0.2')
  expect(netWeight('0', '0')).toBe('0')
  expect(netWeight('1', '2')).toBeNull()
  expect(netWeight('1', '')).toBeNull()
})

it('formats Indian grouping without converting a large balance to a float', () => {
  expect(formatAmount('123456.7')).toBe('₹1,23,456.70')
  expect(formatAmount('9007199254740993.21')).toBe('₹9,00,71,99,25,47,40,993.21')
})
