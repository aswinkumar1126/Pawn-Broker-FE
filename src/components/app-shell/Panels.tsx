import { ReminderNotice } from '@/features/approvals/pages/desk/components/ReminderNotice'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { RecordPrint } from '@/features/settings/pages/printer-config/components/RecordPrint'
import { weightUnit } from '@/lib/weight'
import { QuickActions } from '@/features/accounting/pages/ledger/components/QuickActions'
import { RecordNotes } from '@/features/loans/pages/register/components/RecordNotes'
import { LoanActivity } from '@/components/business/loan-activity'
import { Clock3, TriangleAlert, PanelTopOpen, UserRound } from 'lucide-react'
import { CustomerLink } from '@/features/customers/pages/profile/components/CustomerLink'
import { PageHelp } from '@/features/guidance/components/PageHelp'
import { SearchPanel } from '@/features/workspace/components/SearchPanel'
import { useTabs } from '@/features/workspace/hooks/use-tabs'
import { useTabNavigation } from '@/features/workspace/hooks/use-navigation'
import { recordId } from '@/features/workspace/content/tabs'
import { Dialog } from '@base-ui/react/dialog'
import { Modal } from '@/components/ui/overlay'
import { Button } from '@/components/ui/button'
import { FinancialSummary, LoanStatusBadge } from '@/components/business/finance'
import { CustomerCard } from '@/components/business/customer'
import { ThemeControls } from '@/features/settings/pages/appearance/components/ThemeControls'
import { useAppearance } from '@/features/settings/pages/appearance/hooks/use-appearance'
import '@/features/settings/pages/appearance/appearance.css'
import { useWorkspace } from '@/app/workspace'
import { useAccount } from '@/features/auth/pages/login/hooks/use-session'
import { Sidebar } from './Sidebar'
import { shortcuts } from './navigation'

function Notifications() {
  const format = useDisplay()
  const { branch, read, markRead, inspect } = useWorkspace()
  return (
    <>
      <div className="mb-3 flex items-center justify-between text-sm">
        <span>{branch.name} Branch</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => markRead(branch.alerts)}
          disabled={branch.alerts.every((item) => read.includes(item.reference))}
        >
          Mark all as read
        </Button>
      </div>
      <ReminderNotice />
      {branch.alerts.map((loan) => {
        const pending = loan.status === 'Pending'
        const Icon = pending ? Clock3 : TriangleAlert
        return (
          <button
            key={loan.reference}
            className="alert-item"
            onClick={() => {
              markRead([loan])
              inspect(loan)
            }}
          >
            <Icon
              size={18}
              className={pending ? 'text-brand-ink' : 'text-destructive'}
            />
            <span>
              {pending ? 'Approval pending' : 'Loan overdue'}
              <small>
                {format.customer(loan.customer.label)} · {loan.reference}
              </small>
            </span>
            {!read.includes(loan.reference) && (
              <span
                className="unread-dot"
                aria-label="Unread"
              />
            )}
          </button>
        )
      })}
    </>
  )
}

function ThemeDrawer() {
  const { reset } = useAppearance()
  return (
    <div className="drawer-colors">
      <ThemeControls />
      <Button
        className="mt-4 w-full"
        variant="outline"
        onClick={reset}
      >
        Reset defaults
      </Button>
    </div>
  )
}

const titles = {
  repayment: 'Repayment',
  redemption: 'Redemption',
  actions: 'Quick actions',
  notifications: 'Notifications',
  profile: 'My profile',
  search: 'Search workspace',
  record: 'Customer & loan',
  shortcuts: 'Keyboard shortcuts',
  theme: 'Theme settings',
  help: 'Help for this page',
}

export function Panels() {
  const operator = useAccount()
  const tabs = useTabs((s) => s.enabled)
  const { go } = useTabNavigation()
  const format = useDisplay()
  const { panel, open, record, branch, entry } = useWorkspace()
  if (!panel) return null
  function close(value: boolean) {
    if (!value) open(null)
  }
  if (panel === 'navigation')
    return (
      <Dialog.Root
        open
        onOpenChange={close}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/50" />
          <Dialog.Popup className="fixed inset-y-0 left-0 z-50 w-[min(85vw,285px)] outline-none">
            <Dialog.Title className="sr-only">Navigation</Dialog.Title>
            <Sidebar mobile />
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    )
  return (
    <Modal
      command={panel === 'search'}
      key={panel}
      open
      onOpenChange={close}
      title={panel === 'record' && entry ? 'Transaction details' : titles[panel]}
      drawer={panel === 'notifications' || panel === 'theme' || panel === 'record'}
    >
      {panel === 'repayment' && <QuickActions initial="Repayment" />}
      {panel === 'redemption' && <QuickActions initial="Redemption" />}
      {panel === 'actions' && <QuickActions />}
      {panel === 'search' && <SearchPanel />}
      {panel === 'theme' && <ThemeDrawer />}
      {panel === 'help' && <PageHelp />}
      {panel === 'notifications' && <Notifications />}
      {panel === 'shortcuts' && (
        <FinancialSummary
          rows={shortcuts.map(([keys, label]) => ({
            label,
            value: <kbd>{keys}</kbd>,
          }))}
        />
      )}
      {panel === 'profile' && (
        <>
          <p className="text-muted-foreground">Demo workspace</p>
          <FinancialSummary
            rows={[
              { label: 'Name', value: operator.name },
              { label: 'Session', value: operator.role },
              { label: 'Branch', value: branch.name },
            ]}
          />
          <Button
            className="mt-4"
            variant="outline"
            onClick={() => open('theme')}
          >
            Theme settings
          </Button>
        </>
      )}
      {panel === 'record' && record && (
        <>
          {tabs && (
            <Button
              variant="outline"
              size="sm"
              className="mb-4"
              onClick={() => go(recordId(record.reference))}
            >
              <PanelTopOpen size={15} />
              Open loan in tab
            </Button>
          )}
          {entry && (
            <div className="mb-4 rounded-xl bg-accent p-4 text-accent-foreground">
              <div className="flex items-center justify-between text-sm font-semibold">
                {entry.type}
                <span className="text-xs">{entry.status}</span>
              </div>
              <strong className="my-1 block text-lg">{format.money(entry.amount)}</strong>
              <small>
                {format.timestamp(entry.date)} {format.zone}
              </small>
            </div>
          )}
          <CustomerCard customer={record.customer} />
          <CustomerLink
            id={record.customer.id}
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-ink hover:underline"
          >
            <UserRound size={15} />
            Open customer profile
          </CustomerLink>
          <FinancialSummary
            rows={[
              { label: 'Loan ID', value: record.reference },
              { label: 'Branch', value: branch.name },
              { label: 'Status', value: <LoanStatusBadge status={record.status} /> },
              { label: 'Packet', value: record.packet },
              { label: 'Jewellery', value: record.item + ' · ' + record.purity },
              {
                label: 'Net weight',
                value: format.weight(record.weight) + ' ' + weightUnit,
              },
              { label: 'Loan amount', value: format.money(record.amount) },
            ]}
          />
          <RecordPrint
            branch={branch}
            loan={record}
          />
          <RecordNotes
            key={record.reference}
            loan={record}
          />
          <LoanActivity loan={record} />
          <p className="mt-4 text-xs text-muted-foreground">
            Sample record · Demo workspace
          </p>
        </>
      )}
    </Modal>
  )
}
