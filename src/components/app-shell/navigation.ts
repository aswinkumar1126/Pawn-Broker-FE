import { tabShortcuts } from '@/features/workspace/constants/tabs'
import {
  Gem,
  CalendarDays,
  SlidersHorizontal,
  Building2,
  Store,
  Network,
  Layers,
  ShieldCheck,
  Inbox,
  ListChecks,
  BookOpen,
  LayoutDashboard,
  FilePlus2,
  NotebookTabs,
  CircleCheck,
  Clock3,
  CircleAlert,
  Printer,
  Palette,
  Blocks,
  Users,
  HandCoins,
  Settings,
  type LucideIcon,
} from 'lucide-react'

export const destinations = {
  '/': 'Dashboard',
  '/masters/companies': 'Company master',
  '/masters/branches': 'Branch master',
  '/masters/items': 'Item master',
  '/masters/periods': 'Period master',
  '/masters/ranges': 'Appraisal ranges',
  '/tasks': 'Task inbox',
  '/checklist': 'Daily checklist',
  '/approvals': 'Approval desk',
  '/ledger': 'Transaction ledger',
  '/customers': 'Customers',
  '/loans/new': 'New gold loan',
  '/loans': 'Loan register',
  '/loans/active': 'Active loans',
  '/loans/pending': 'Pending approval',
  '/loans/overdue': 'Overdue loans',
  '/appearance': 'Appearance',
  '/printers': 'Printer config',
  '/components': 'Component library',
} as const
export type Destination = keyof typeof destinations
export type Section = { name: string; icon: LucideIcon; paths: Destination[] }
export const subpages: Partial<Record<Destination, Destination[]>> = {
  '/loans': ['/loans/active', '/loans/pending', '/loans/overdue'],
}

export const pageIcons: Partial<Record<Destination, LucideIcon>> = {
  '/masters/companies': Building2,
  '/masters/branches': Store,
  '/masters/items': Gem,
  '/masters/periods': CalendarDays,
  '/masters/ranges': SlidersHorizontal,
  '/loans/new': FilePlus2,
  '/loans': NotebookTabs,
  '/loans/active': CircleCheck,
  '/loans/pending': Clock3,
  '/loans/overdue': CircleAlert,
  '/appearance': Palette,
  '/printers': Printer,
  '/components': Blocks,
}

export function parentPage(path: string) {
  return (Object.keys(subpages) as Destination[]).find((parent) =>
    subpages[parent]?.some((child) => child === path),
  )
}

export const sections: Section[] = [
  { name: 'Dashboard', icon: LayoutDashboard, paths: ['/'] },
  { name: 'Task inbox', icon: Inbox, paths: ['/tasks'] },
  { name: 'Daily checklist', icon: ListChecks, paths: ['/checklist'] },
  { name: 'Approval desk', icon: ShieldCheck, paths: ['/approvals'] },
  { name: 'Transaction ledger', icon: BookOpen, paths: ['/ledger'] },
  { name: 'Customers', icon: Users, paths: ['/customers'] },
  {
    name: 'Gold loans',
    icon: HandCoins,
    paths: ['/loans/new', '/loans', ...(subpages['/loans'] ?? [])],
  },
  {
    name: 'Organization',
    icon: Network,
    paths: ['/masters/companies', '/masters/branches'],
  },
  {
    name: 'Lending masters',
    icon: Layers,
    paths: ['/masters/items', '/masters/periods', '/masters/ranges'],
  },
  {
    name: 'Settings',
    icon: Settings,
    paths: ['/appearance', '/printers', '/components'],
  },
]

export const shortcuts = [
  ['Ctrl / ⌘ K', 'Search workspace'],
  ['Alt N', 'New gold loan'],
  ['Alt L', 'Loan register'],
  ['Alt C', 'Customers'],
  ['Alt B', 'Toggle navigation'],
  ['Alt P', 'Toggle privacy mode'],
  ['Alt T', 'Theme settings'],
  ...tabShortcuts,
  ['Alt 1 – 9', 'Run one of my tools'],
  ['Alt H', 'Help for this page'],
  ['Alt Q', 'Quick entry in expert mode'],
  ['1 – 9, 0', 'Open a section of a customer'],
  ['[ / ]', 'Previous / next customer'],
  ['?', 'Keyboard shortcuts'],
]
