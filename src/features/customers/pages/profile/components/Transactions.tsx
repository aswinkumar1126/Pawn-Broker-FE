import { useState } from 'react'
import { ReceiptText } from 'lucide-react'
import { DataState } from '@/components/ui/data-state'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { transactionsOf } from '../content/transactions'
import type { Profile } from '../types'

const filters = [
  'All',
  'Interest payment',
  'Repayment',
  'Redemption',
  'Requests',
] as const
const page = 15
export function Transactions({
  profile,
  receipt,
}: {
  profile: Profile
  receipt: (id: string) => void
}) {
  const format = useDisplay()
  const [filter, setFilter] = useState<(typeof filters)[number]>('All')
  const [limit, setLimit] = useState(page)
  const rows = transactionsOf(profile).filter((row) =>
    filter === 'All'
      ? true
      : filter === 'Requests'
        ? row.outstanding === undefined
        : row.type === filter,
  )
  return (
    <>
      <div
        className="c360-filters"
        role="group"
        aria-label="Filter transactions"
      >
        {filters.map((name) => (
          <button
            key={name}
            aria-pressed={filter === name}
            onClick={() => {
              setFilter(name)
              setLimit(page)
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="ui-panel c360-table">
        <table aria-label="Customer transactions">
          <thead>
            <tr>
              <th>Date</th>
              <th>Transaction</th>
              <th>Loan</th>
              <th>Mode</th>
              <th>Paid out</th>
              <th>Received</th>
              <th>Principal left</th>
              <th>
                <span className="sr-only">Receipt</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, limit).map((row) => (
              <tr key={row.id}>
                <td>{format.day(row.at)}</td>
                <td>
                  <strong>{row.type}</strong>
                  <small>
                    {row.outstanding === undefined ? row.status : row.reference}
                  </small>
                </td>
                <td>{row.loan}</td>
                <td>{row.mode}</td>
                <td>{row.out ? format.money(row.out) : '—'}</td>
                <td>{row.received ? format.money(row.received) : '—'}</td>
                <td>
                  {row.outstanding === undefined
                    ? 'Not posted'
                    : format.money(row.outstanding)}
                </td>
                <td>
                  {row.payment && (
                    <button
                      aria-label={'View receipt ' + row.reference}
                      title="View receipt"
                      onClick={() => receipt(row.id)}
                    >
                      <ReceiptText size={16} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && (
          <DataState
            state="empty"
            message="No transactions of this kind"
          />
        )}
      </div>
      {rows.length > limit && (
        <button
          className="c360-more"
          onClick={() => setLimit(rows.length)}
        >
          Show all {rows.length} transactions
        </button>
      )}
    </>
  )
}
