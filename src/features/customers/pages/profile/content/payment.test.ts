import { expect, it } from 'vitest'
import { checkAmount, suggested } from './payment'

const balance = {
  principal: 72500,
  accrued: 2175,
  paid: 1087.5,
  interest: 1087.5,
  total: 73587.5,
}
it('suggests the amount that settles each kind of payment', () => {
  expect(suggested('Interest payment', balance)).toBe('1087.5')
  expect(suggested('Redemption', balance)).toBe('73587.5')
  expect(suggested('Repayment', balance)).toBe('')
  expect(suggested('Interest payment', { ...balance, interest: 0 })).toBe('')
  expect(suggested('Renewal', { ...balance, interest: 0 })).toBe('0')
})
it('checks the amount against the balance', () => {
  expect(checkAmount('Repayment', '72499.99', balance)).toBe('')
  expect(checkAmount('Repayment', '72500', balance)).toContain('Redemption')
  expect(checkAmount('Redemption', '73587.49', balance)).toContain('less than')
  expect(checkAmount('Redemption', '73587.50', balance)).toBe('')
  expect(checkAmount('Renewal', '1000', balance)).toContain('interest due')
  expect(checkAmount('Renewal', '0', { ...balance, interest: 0 })).toBe('')
  for (const text of ['', '0', '-5', '1.234', 'abc'])
    expect(checkAmount('Interest payment', text, balance)).not.toBe('')
})
