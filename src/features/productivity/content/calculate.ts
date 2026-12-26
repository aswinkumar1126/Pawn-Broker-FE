import Decimal from 'decimal.js'
import type { Operation } from '../types'
export function calculate(mode: Operation, left: string, right: string, months: string) {
  const interest = mode === 'Simple interest'
  if (
    !(interest ? [left, right, months] : [left, right]).every((x) =>
      /^-?\d{1,15}(\.\d{1,6})?$/.test(x),
    )
  )
    return
  const a = new Decimal(left),
    b = new Decimal(right)
  if (interest && [a, b, new Decimal(months)].some((x) => x.isNegative())) return
  if (mode === 'Divide' && b.isZero()) return
  const value = () => {
    switch (mode) {
      case 'Simple interest':
        return a.times(b).times(months).div(100)
      case 'Percentage':
        return a.times(b).div(100)
      case 'Add':
        return a.plus(b)
      case 'Subtract':
        return a.minus(b)
      case 'Multiply':
        return a.times(b)
      case 'Divide':
        return a.div(b)
    }
  }
  const result = value()
  return {
    amount: interest ? result.toFixed(2) : result.toDecimalPlaces(6).toFixed(),
    total: interest ? a.plus(result).toFixed(2) : undefined,
  }
}
