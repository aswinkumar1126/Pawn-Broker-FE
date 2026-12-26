import { z } from 'zod'
import type { JewelleryDetail, Loan } from '@/app/demo'
import type { MobileStatus } from '@/components/business/mobile-status'
import type { Customer } from '@/components/business/customer'
import type { Request } from '@/features/approvals/pages/desk/types'
import { documentTypes, followUpKinds } from '../constants/options'

const details = z.object({
  label: z.string(),
  phone: z.string(),
  email: z.string(),
  address: z.string(),
  occupation: z.string(),
})
export type Details = z.infer<typeof details>

const file = z.object({
  id: z.string(),
  type: z.enum(documentTypes),
  name: z.string(),
  number: z.string(),
  at: z.string(),
  expires: z.string(),
  by: z.string(),
})
export type CustomerDocument = z.infer<typeof file>

const followUp = z.object({
  id: z.string(),
  kind: z.enum(followUpKinds),
  title: z.string(),
  date: z.string(),
  time: z.string(),
  amount: z.string(),
  loan: z.string(),
  at: z.string(),
  by: z.string(),
  done: z.string().optional(),
})
export type FollowUp = z.infer<typeof followUp>

const note = z.object({
  id: z.string(),
  text: z.string(),
  important: z.boolean(),
  pinned: z.boolean(),
  at: z.string(),
  by: z.string(),
})
export type Note = z.infer<typeof note>

const change = z.object({
  id: z.string(),
  at: z.string(),
  by: z.string(),
  title: z.string(),
  before: z.string(),
  after: z.string(),
  /** The timeline already shows this action as a document, note or follow-up. */
  covered: z.boolean().optional(),
})
export type Change = z.infer<typeof change>

export const recordSchema = z.object({
  details,
  documents: z.array(file),
  followUps: z.array(followUp),
  notes: z.array(note),
  changes: z.array(change),
  /** Small images as data URLs. The key is "face" or a jewellery line. */
  photos: z.record(z.string(), z.string().startsWith('data:image/')),
})
export type CustomerRecord = z.infer<typeof recordSchema>

export type Payment = {
  id: string
  at: string
  kind: 'Interest payment' | 'Repayment' | 'Redemption'
  mode: string
  reference: string
  interest: number
  principal: number
}
export type LoanState = 'Active' | 'Overdue' | 'Pending' | 'Redeemed' | 'Closed'
export type Holding = {
  loan: Loan
  state: LoanState
  opened: string
  maturity: string
  closed?: string
  months: number
  rate: number
  payments: Payment[]
  pieces: JewelleryDetail[]
  /** The loan is only part of the sample history, so it is not in the loan register. */
  past: boolean
}
export type Balance = {
  principal: number
  accrued: number
  paid: number
  interest: number
  total: number
}

export type Profile = {
  customer: Customer & { mobileStatus: MobileStatus }
  record: CustomerRecord
  since: string
  visited: string
  holdings: Holding[]
  open: Holding[]
  requests: Request[]
  totals: Balance & { weight: number; loans: number }
}
