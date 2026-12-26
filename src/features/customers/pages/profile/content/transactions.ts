import Decimal from 'decimal.js'
import { latest } from '@/features/approvals/pages/desk/content/workflow'
import type { Payment, Profile } from '../types'

export type Transaction = {
  id: string
  at: string
  type: string
  loan: string
  mode: string
  reference: string
  /** Money paid out to the customer. */
  out: number
  /** Money received from the customer. */
  received: number
  /** Principal left on that loan. Empty for requests that are not posted. */
  outstanding?: number
  status: string
  payment?: Payment
}

export function transactionsOf(profile: Profile): Transaction[] {
  const rows: Transaction[] = []
  for (const holding of profile.holdings) {
    if (holding.state === 'Pending') continue
    const { reference, amount } = holding.loan
    let left = new Decimal(amount)
    rows.push({
      id: 'opening-' + reference,
      at: holding.opened,
      type: 'Loan opening',
      loan: reference,
      mode: 'Cash',
      reference,
      out: amount,
      received: 0,
      outstanding: amount,
      status: 'Sample entry',
    })
    for (const payment of holding.payments) {
      left = left.minus(payment.principal)
      rows.push({
        id: payment.id,
        at: payment.at,
        type: payment.kind,
        loan: reference,
        mode: payment.mode,
        reference: payment.reference,
        out: 0,
        received: new Decimal(payment.interest).plus(payment.principal).toNumber(),
        outstanding: left.toNumber(),
        status: 'Sample entry',
        payment,
      })
    }
  }
  for (const request of profile.requests) {
    if (request.kind === 'New loan' || request.kind === 'Loan review') continue
    const values = latest(request)
    rows.push({
      id: request.id,
      at: new Date(request.history[0].at).toISOString(),
      type: request.kind,
      loan: values.details.Loan ?? '',
      mode: values.details['Payment mode'] ?? '—',
      reference: values.details['Payment reference'] || request.reference,
      out: 0,
      received: request.kind === 'Renewal' ? 0 : Number(values.amount),
      status: request.status,
    })
  }
  return rows.sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
}
