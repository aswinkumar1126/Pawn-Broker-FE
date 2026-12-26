import { useMemo } from 'react'
import { useWorkspace } from '@/app/workspace'
import { recordOf, useCustomers } from './use-customers'

/** Branch loans with the customer details edited in this session. */
export function useCustomerLoans() {
  const loans = useWorkspace((s) => s.branch.loans)
  const records = useCustomers((s) => s.records)
  return useMemo(
    () =>
      loans.map((loan) => {
        if (!records[loan.customer.id]) return loan
        const { label, phone } = recordOf(records, loan).details
        const same = phone === loan.customer.phone
        return {
          ...loan,
          customer: {
            ...loan.customer,
            label,
            phone,
            mobileStatus: same ? loan.customer.mobileStatus : ('Unverified' as const),
          },
        }
      }),
    [loans, records],
  )
}
