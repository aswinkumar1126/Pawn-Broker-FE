import Decimal from 'decimal.js'
import type { Day } from '../types'

export const validCash = (value: string) => /^\d{1,12}(\.\d{1,2})?$/.test(value)

/** Empty when an amount is missing. Received and paid out count as zero when empty. */
export function cashResult(day: Day) {
  const received = day.received || '0'
  const paid = day.paid || '0'
  if (![day.opening, received, paid].every(validCash)) return {}
  const expected = new Decimal(day.opening).plus(received).minus(paid)
  return {
    expected: expected.toNumber(),
    difference: validCash(day.closing)
      ? new Decimal(day.closing).minus(expected).toNumber()
      : undefined,
  }
}
