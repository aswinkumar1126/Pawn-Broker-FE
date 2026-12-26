import Decimal from 'decimal.js'
import type { Loan } from '@/app/demo'
export type Line = {
  kind: 'section' | 'data' | 'subtotal' | 'grand'
  label: string
  loan?: Loan
  weight?: number
  amount?: number
}

function total(loans: Loan[], label: string, kind: 'subtotal' | 'grand'): Line {
  const sum = (key: 'amount' | 'weight') =>
    loans.reduce((value, loan) => value.plus(loan[key]), new Decimal(0)).toNumber()
  return { kind, label, weight: sum('weight'), amount: sum('amount') }
}

export function loanLines(loans: Loan[]) {
  const rows: Line[] = []
  for (const status of new Set(loans.map((loan) => loan.status))) {
    const group = loans.filter((loan) => loan.status === status)
    rows.push({ kind: 'section', label: status + ' (' + group.length + ')' })
    for (const loan of group)
      rows.push({
        kind: 'data',
        label: loan.reference,
        loan,
        weight: loan.weight,
        amount: loan.amount,
      })
    rows.push(total(group, status + ' subtotal', 'subtotal'))
  }
  return { rows, footer: loans.length ? [total(loans, 'Grand total', 'grand')] : [] }
}
