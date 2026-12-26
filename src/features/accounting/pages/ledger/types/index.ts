import type { Loan } from '@/app/demo'
export type Entry = {
  id: string
  loan: Loan
  type: string
  date: string
  amount: number
  status: string
}
