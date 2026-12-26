import {
  Banknote,
  BookOpen,
  CircleAlert,
  CircleDollarSign,
  EyeOff,
  FilePlus2,
  ListChecks,
  NotebookTabs,
  PackageOpen,
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  Inbox,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { Panel } from '@/app/workspace'
import type { Destination } from '@/components/app-shell/navigation'
import type { PaymentKind } from '@/features/customers/pages/profile/constants/options'

export type Tool = {
  id: string
  label: string
  icon: LucideIcon
  page?: Destination
  panel?: Panel
  payment?: PaymentKind
}
export const tools: Tool[] = [
  { id: 'new-loan', label: 'New loan', icon: FilePlus2, page: '/loans/new' },
  {
    id: 'interest',
    label: 'Interest',
    icon: CircleDollarSign,
    payment: 'Interest payment',
  },
  { id: 'repay', label: 'Part payment', icon: Banknote, payment: 'Repayment' },
  { id: 'redeem', label: 'Release pledge', icon: PackageOpen, payment: 'Redemption' },
  { id: 'renew', label: 'Renew loan', icon: RefreshCw, payment: 'Renewal' },
  { id: 'customers', label: 'Find customer', icon: Users, page: '/customers' },
  { id: 'register', label: 'All loans', icon: NotebookTabs, page: '/loans' },
  { id: 'overdue', label: 'Overdue', icon: CircleAlert, page: '/loans/overdue' },
  { id: 'approvals', label: 'Approvals', icon: ShieldCheck, page: '/approvals' },
  { id: 'tasks', label: 'My tasks', icon: Inbox, page: '/tasks' },
  { id: 'ledger', label: 'Ledger', icon: BookOpen, page: '/ledger' },
  { id: 'checklist', label: 'Checklist', icon: ListChecks, page: '/checklist' },
  { id: 'printers', label: 'Printers', icon: Printer, page: '/printers' },
  { id: 'search', label: 'Search', icon: Search, panel: 'search' },
  { id: 'privacy', label: 'Privacy', icon: EyeOff },
]
/** Alt + 1 to Alt + 9 run the chosen tools. */
export const toolLimit = 9
export const defaultTools = ['customers', 'interest', 'repay', 'overdue', 'checklist']
