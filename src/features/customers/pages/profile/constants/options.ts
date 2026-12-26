import {
  Banknote,
  CalendarClock,
  CircleDollarSign,
  FileUp,
  FilePlus2,
  PackageOpen,
  RefreshCw,
  UserPen,
  type LucideIcon,
} from 'lucide-react'
import type { WorkspaceOptions } from '@/theme/workspace'

export const documentTypes = [
  'Identity proof',
  'Address proof',
  'Photograph',
  'Bank details',
  'Receipt',
  'Other',
] as const
export const followUpKinds = ['Reminder', 'Commitment', 'Appointment'] as const
export const paymentModes = ['Cash', 'UPI', 'Bank transfer'] as const
export const paymentKinds = [
  'Interest payment',
  'Repayment',
  'Redemption',
  'Renewal',
] as const
export type PaymentKind = (typeof paymentKinds)[number]

/** Sample rules. Replace them with the terms and policy of the business. */
export const sample = {
  monthlyRate: 1.5,
  terms: [12, 12, 18, 12, 12, 24],
  opened: '2026-01-08T11:00:00+05:30',
  required: ['Identity proof', 'Address proof', 'Photograph'],
  maturityDays: 30,
  documentDays: 60,
} as const

type Toggle = {
  [K in keyof WorkspaceOptions]: WorkspaceOptions[K] extends boolean ? K : never
}[keyof WorkspaceOptions]
export const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'loans', label: 'Loans' },
  { id: 'jewellery', label: 'Jewellery', option: 'customerJewellery' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'documents', label: 'Documents', option: 'customerDocuments' },
  { id: 'timeline', label: 'Timeline', option: 'customerTimeline' },
  { id: 'followups', label: 'Follow-ups', option: 'customerFollowUps' },
  { id: 'notes', label: 'Notes', option: 'customerNotes' },
  { id: 'approvals', label: 'Approvals', option: 'customerApprovals', extra: true },
  { id: 'audit', label: 'Audit history', option: 'customerAudit', extra: true },
] as const satisfies readonly {
  id: string
  label: string
  option?: Toggle
  /** Left out of beginner mode until every section is asked for. */
  extra?: boolean
}[]
export type TabName = (typeof tabs)[number]['id']

export type Dialog =
  PaymentKind | 'followup' | 'commitment' | 'details' | 'document' | 'compare'
export const quickActions: { label: string; icon: LucideIcon; dialog?: Dialog }[] = [
  { label: 'New gold loan', icon: FilePlus2 },
  { label: 'Interest payment', icon: CircleDollarSign, dialog: 'Interest payment' },
  { label: 'Partial repayment', icon: Banknote, dialog: 'Repayment' },
  { label: 'Redemption', icon: PackageOpen, dialog: 'Redemption' },
  { label: 'Renewal', icon: RefreshCw, dialog: 'Renewal' },
  { label: 'Schedule follow-up', icon: CalendarClock, dialog: 'followup' },
  { label: 'Update details', icon: UserPen, dialog: 'details' },
  { label: 'Upload document', icon: FileUp, dialog: 'document' },
]
