import type { LoanStatus } from '@/components/business/finance'

export type SampleLoan = {
  reference: string
  customer: string
  item: string
  weight: number
  amount: number
  status: LoanStatus
}
