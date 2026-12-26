import Decimal from 'decimal.js'
import type { Balance, Holding } from '../types'
import { addMonths, monthsBetween } from './dates'

type Terms = Pick<Holding, 'loan' | 'opened' | 'rate' | 'payments'>

/** Simple interest for one month, on the principal left when that month began. */
export function monthInterest(terms: Terms, month: number) {
  const start = Date.parse(addMonths(terms.opened, month - 1))
  return terms.payments
    .filter((p) => Date.parse(p.at) <= start)
    .reduce((left, p) => left.minus(p.principal), new Decimal(terms.loan.amount))
    .times(terms.rate)
    .div(100)
    .toDecimalPlaces(2)
}

export function balanceOf(holding: Holding, now: number): Balance {
  if (holding.state !== 'Active' && holding.state !== 'Overdue')
    return { principal: 0, accrued: 0, paid: 0, interest: 0, total: 0 }
  const paid = holding.payments.reduce((sum, p) => sum.plus(p.interest), new Decimal(0))
  const principal = holding.payments.reduce(
    (left, p) => left.minus(p.principal),
    new Decimal(holding.loan.amount),
  )
  let accrued = new Decimal(0)
  for (let month = 1; month <= monthsBetween(holding.opened, now); month++)
    accrued = accrued.plus(monthInterest(holding, month))
  const interest = Decimal.max(0, accrued.minus(paid))
  return {
    principal: principal.toNumber(),
    accrued: accrued.toNumber(),
    paid: paid.toNumber(),
    interest: interest.toNumber(),
    total: principal.plus(interest).toNumber(),
  }
}

export function sumBalances(items: Balance[]): Balance {
  const add = (key: keyof Balance) =>
    items.reduce((sum, item) => sum.plus(item[key]), new Decimal(0)).toNumber()
  return {
    principal: add('principal'),
    accrued: add('accrued'),
    paid: add('paid'),
    interest: add('interest'),
    total: add('total'),
  }
}
