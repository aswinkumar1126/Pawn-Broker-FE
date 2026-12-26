import Decimal from 'decimal.js'
import type { Branch, Loan } from '@/app/demo'
import type { Request } from '@/features/approvals/pages/desk/types'
import { latest } from '@/features/approvals/pages/desk/content/workflow'
import type { CustomerRecord, Profile } from '../types'
import { balanceOf, sumBalances } from './balance'
import { customerDates, sampleHoldings } from './samples'

export function buildProfile(
  branch: Branch,
  loan: Loan,
  record: CustomerRecord,
  requests: Request[],
  now: number,
): Profile {
  const { label, phone } = record.details
  const holdings = sampleHoldings(branch, loan, now)
  const open = holdings.filter((h) => h.state === 'Active' || h.state === 'Overdue')
  return {
    customer: {
      ...loan.customer,
      label,
      phone,
      // A changed number has to be verified again.
      mobileStatus:
        phone === loan.customer.phone
          ? (loan.customer.mobileStatus ?? 'Unverified')
          : 'Unverified',
    },
    record,
    ...customerDates(branch, loan),
    holdings,
    open,
    requests: requests.filter((r) => latest(r).details.Customer === loan.customer.id),
    totals: {
      ...sumBalances(open.map((h) => balanceOf(h, now))),
      loans: open.length,
      weight: open.reduce((sum, h) => sum.plus(h.loan.weight), new Decimal(0)).toNumber(),
    },
  }
}

/** Money asked for in requests that the demo does not post to the loan balance. */
export function unposted(profile: Profile) {
  return profile.requests
    .filter(
      (r) =>
        (r.kind === 'Interest payment' ||
          r.kind === 'Repayment' ||
          r.kind === 'Redemption') &&
        r.status !== 'Rejected',
    )
    .reduce((sum, r) => sum.plus(latest(r).amount), new Decimal(0))
    .toNumber()
}
