import { weightUnit } from '@/lib/weight'
import type { SampleLoan } from '../types'
import type { Source } from '@/features/report-export/types'
import { data } from '@/features/report-export/content/model'
export function samplesSource(rows: SampleLoan[]): Source {
  return {
    title: 'Sample loans',
    filename: 'sample-loans',
    sample: true,
    columns: [
      { label: 'Loan ID', width: 15 },
      { label: 'Customer', sensitive: 'name', width: 24 },
      { label: 'Item', width: 19 },
      { label: 'Weight (' + weightUnit + ')', width: 16, format: 'weight' },
      { label: 'Amount (INR)', width: 20, format: 'amount' },
      { label: 'Status', width: 15 },
    ],
    rows: rows.map((loan) =>
      data(
        loan.reference,
        loan.customer,
        loan.item,
        loan.weight,
        loan.amount,
        loan.status,
      ),
    ),
  }
}
