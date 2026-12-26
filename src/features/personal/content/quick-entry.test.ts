import { expect, it } from 'vitest'
import { parseEntry } from './quick-entry'

const loans = ['GL-2048', 'GL-2046']
it('reads a loan, action, amount and mode in any order', () => {
  expect(parseEntry('2048 int 1200 upi', loans)).toEqual({
    loan: 'GL-2048',
    kind: 'Interest payment',
    amount: '1200',
    mode: 'UPI',
  })
  expect(parseEntry(' Cash REDEEM gl-2046 ', loans)).toMatchObject({
    loan: 'GL-2046',
    kind: 'Redemption',
    mode: 'Cash',
  })
  // The second number is an amount even when it matches another loan.
  expect(parseEntry('2048 repay 2046', loans)).toMatchObject({
    loan: 'GL-2048',
    amount: '2046',
  })
})
it('explains what is missing', () => {
  expect(parseEntry('2047 int', loans)).toContain('open loan')
  expect(parseEntry('2048 500', loans)).toContain('Add int')
  expect(parseEntry('2048 int lots', loans)).toBe('Not understood: lots')
})
