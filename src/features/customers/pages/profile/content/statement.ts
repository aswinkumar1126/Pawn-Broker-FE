import type { Source } from '@/features/report-export/types'
import { data } from '@/features/report-export/content/model'
import type { Profile } from '../types'
import { transactionsOf } from './transactions'
import { dateOf } from './dates'

/** Posted entries oldest first. Requests that are still being reviewed are left out. */
export function statementOf(profile: Profile): Source {
  const { customer } = profile
  return {
    title: 'Customer statement ' + customer.id,
    filename: 'customer-statement-' + customer.id,
    filters: 'Posted entries',
    columns: [
      { label: 'Date', width: 13 },
      { label: 'Customer', width: 20, sensitive: 'name' },
      { label: 'Particulars', width: 19 },
      { label: 'Loan ID', width: 12 },
      { label: 'Receipt', width: 16 },
      { label: 'Mode', width: 14 },
      { label: 'Paid out', width: 15, format: 'amount' },
      { label: 'Received', width: 15, format: 'amount' },
      { label: 'Principal left', width: 16, format: 'amount', summary: 'None' },
    ],
    rows: transactionsOf(profile)
      .filter((row) => row.outstanding !== undefined)
      .reverse()
      .map((row) =>
        data(
          dateOf(row.at).split('-').reverse().join('-'),
          customer.label,
          row.type,
          row.loan,
          row.reference,
          row.mode,
          row.out,
          row.received,
          row.outstanding ?? 0,
        ),
      ),
  }
}
