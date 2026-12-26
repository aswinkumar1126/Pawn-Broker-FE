import { lazyRouteComponent, type RouteComponent } from '@tanstack/react-router'
import type { Destination } from '@/components/app-shell/navigation'
const register = lazyRouteComponent(
  () => import('@/features/loans/pages/register/RegisterPage'),
  'RegisterPage',
)

export const pages = {
  '/masters/companies': lazyRouteComponent(
    () => import('@/features/masters/pages/company/CompanyPage'),
    'CompanyPage',
  ),
  '/masters/branches': lazyRouteComponent(
    () => import('@/features/masters/pages/branch/BranchPage'),
    'BranchPage',
  ),
  '/masters/items': lazyRouteComponent(
    () => import('@/features/masters/pages/item/ItemPage'),
    'ItemPage',
  ),
  '/masters/periods': lazyRouteComponent(
    () => import('@/features/masters/pages/period/PeriodPage'),
    'PeriodPage',
  ),
  '/masters/ranges': lazyRouteComponent(
    () => import('@/features/masters/pages/appraisal-range/AppraisalRangePage'),
    'AppraisalRangePage',
  ),
  '/printers': lazyRouteComponent(
    () => import('@/features/settings/pages/printer-config/PrinterConfigPage'),
    'PrinterConfigPage',
  ),
  '/approvals': lazyRouteComponent(
    () => import('@/features/approvals/pages/desk/ApprovalDeskPage'),
    'ApprovalDeskPage',
  ),
  '/tasks': lazyRouteComponent(
    () => import('@/features/tasks/pages/inbox/InboxPage'),
    'InboxPage',
  ),
  '/checklist': lazyRouteComponent(
    () => import('@/features/tasks/pages/checklist/ChecklistPage'),
    'ChecklistPage',
  ),
  '/ledger': lazyRouteComponent(
    () => import('@/features/accounting/pages/ledger/LedgerPage'),
    'LedgerPage',
  ),
  '/': lazyRouteComponent(
    () => import('@/features/dashboard/pages/overview/OverviewPage'),
    'OverviewPage',
  ),
  '/customers': lazyRouteComponent(
    () => import('@/features/customers/pages/directory/DirectoryPage'),
    'DirectoryPage',
  ),
  '/loans': register,
  '/loans/active': register,
  '/loans/overdue': register,
  '/loans/pending': register,
  '/loans/new': lazyRouteComponent(
    () => import('@/features/loans/pages/new-gold-loan/NewGoldLoanPage'),
    'NewGoldLoanPage',
  ),
  '/appearance': lazyRouteComponent(
    () => import('@/features/settings/pages/appearance/AppearancePage'),
    'AppearancePage',
  ),
  '/components': lazyRouteComponent(
    () => import('@/features/settings/pages/component-library/ComponentLibraryPage'),
    'ComponentLibraryPage',
  ),
} satisfies Record<Destination, RouteComponent>
