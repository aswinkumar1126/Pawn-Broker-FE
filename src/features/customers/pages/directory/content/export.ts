import type { Loan } from '@/app/demo'
import type { Source } from '@/features/report-export/types'
import { data } from '@/features/report-export/content/model'
export function customersSource(rows: Loan[]): Source {
  return {
    title: 'Customer directory',
    filename: 'customers',
    columns: [
      { label: 'Customer', sensitive: 'name', width: 24 },
      { label: 'Customer ID', width: 17 },
      { label: 'Phone', sensitive: 'phone', width: 18 },
      { label: 'Mobile status', width: 18 },
      { label: 'KYC', width: 15 },
      { label: 'Loan ID', width: 15 },
      { label: 'Status', width: 15 },
    ],
    rows: rows.map(({ customer, reference, status }) =>
      data(
        customer.label,
        customer.id,
        customer.phone,
        customer.mobileStatus ?? 'Unverified',
        customer.kyc,
        reference,
        status,
      ),
    ),
  }
}
