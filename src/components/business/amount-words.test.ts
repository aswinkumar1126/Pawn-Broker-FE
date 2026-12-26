import { expect, it } from 'vitest'
import { amountInWords } from './amount-words'
it('spells exact rupees and paise in Indian groups', () => {
  expect(amountInWords('12345678.05')).toBe(
    'One crore twenty three lakh forty five thousand six hundred seventy eight rupees and five paise only',
  )
  expect(amountInWords('1.01')).toBe('One rupee and one paisa only')
  expect(amountInWords('0')).toBe('Zero rupees only')
  expect(amountInWords('0.5')).toBe('Zero rupees and fifty paise only')
  expect(amountInWords('1.234')).toBe('')
})
