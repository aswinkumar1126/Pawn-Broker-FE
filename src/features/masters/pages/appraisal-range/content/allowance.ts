import Decimal from 'decimal.js'
import type { Draft } from '../../../types'

// Match PawnService's per-line rounding before summing any allowances.
export function exampleAllowance(amount: string, values: Draft) {
  if (
    !/^\d+(\.\d{1,2})?$/.test(amount) ||
    Number(amount) < 0.01 ||
    Number(amount) > 999999999999.99
  )
    return
  if (
    !/^\d+(\.\d{1,4})?$/.test(values.advancePercentage) ||
    Number(values.advancePercentage) > 100
  )
    return
  if (
    !values.fromRange ||
    !(Number(amount) >= Number(values.fromRange)) ||
    (values.toRange && !(Number(amount) < Number(values.toRange)))
  )
    return
  return new Decimal(amount)
    .times(values.advancePercentage)
    .div(100)
    .toFixed(2, Decimal.ROUND_DOWN)
}
