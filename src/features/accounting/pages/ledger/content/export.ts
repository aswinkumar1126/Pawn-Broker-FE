import type { Entry } from '../types'
import type { Source } from '@/features/report-export/types'
import { data } from '@/features/report-export/content/model'
export function ledgerSource(rows: Entry[]): Source {
  return {
    title: 'Transaction ledger',
    filename: 'transaction-ledger',
    columns: [
      { label: 'Loan ID', width: 15 },
      { label: 'Customer', sensitive: 'name', width: 23 },
      { label: 'Date (IST)', width: 19 },
      { label: 'Type', width: 18 },
      { label: 'Status', width: 18 },
      { label: 'Amount (INR)', width: 19, format: 'amount' },
    ],
    rows: rows.map((entry) =>
      data(
        entry.loan.reference,
        entry.loan.customer.label,
        new Date(entry.date).toLocaleDateString('en-IN', {
          dateStyle: 'medium',
          timeZone: 'Asia/Kolkata',
        }),
        entry.type,
        entry.status,
        entry.amount,
      ),
    ),
  }
}
