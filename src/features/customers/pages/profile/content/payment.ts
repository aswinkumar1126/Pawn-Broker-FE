import Decimal from 'decimal.js'
import type { PaymentKind } from '../constants/options'
import type { Balance } from '../types'

const text = (value: number) => new Decimal(value).toDecimalPlaces(2).toString()

/** Left empty when the customer decides the amount, or when no interest is due. */
export function suggested(kind: PaymentKind, balance: Balance) {
  if (kind === 'Repayment' || (kind === 'Interest payment' && !balance.interest))
    return ''
  return text(kind === 'Redemption' ? balance.total : balance.interest)
}

export function checkAmount(kind: PaymentKind, amount: string, balance: Balance) {
  if (!/^\d{1,12}(\.\d{1,2})?$/.test(amount))
    return 'Enter an amount with up to two decimals.'
  const value = new Decimal(amount)
  // A renewal without interest due is allowed.
  if (kind === 'Renewal')
    return value.lt(balance.interest) ? 'Collect all the interest due to renew.' : ''
  if (value.isZero()) return 'Enter an amount above zero.'
  if (kind === 'Repayment' && value.gte(balance.principal))
    return 'This covers the whole principal. Use Redemption instead.'
  if (kind === 'Redemption' && value.lt(balance.total))
    return 'This is less than the total to settle.'
  return ''
}
