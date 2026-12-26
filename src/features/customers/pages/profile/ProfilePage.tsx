import { useState } from 'react'
import { ChevronLeft, ChevronRight, GitCompare, Maximize2, Minimize2 } from 'lucide-react'
import { toast } from 'sonner'
import type { Loan } from '@/app/demo'
import { useWorkspace } from '@/app/workspace'
import { Button } from '@/components/ui/button'
import { TabGroup } from '@/components/ui/tabs'
import { useApprovals } from '@/features/approvals/pages/desk/hooks/use-approvals'
import { useNewLoan } from '@/features/loans/pages/new-gold-loan/hooks/use-new-loan'
import { ExportButton } from '@/features/report-export/components/ExportButton'
import { useFullscreen } from '@/features/settings/pages/printer-config/hooks/use-fullscreen'
import { customerId } from '@/features/workspace/content/tabs'
import { useTabNavigation } from '@/features/workspace/hooks/use-navigation'
import { useTheme } from '@/theme/use-theme'
import { Alerts } from './components/Alerts'
import { Approvals } from './components/Approvals'
import { Audit } from './components/Audit'
import { CompareDialog } from './components/CompareDialog'
import { DetailsDialog } from './components/DetailsDialog'
import { isPayment } from './components/dialogs'
import { DocumentDialog } from './components/DocumentDialog'
import { Documents } from './components/Documents'
import { FollowUpDialog } from './components/FollowUpDialog'
import { FollowUps } from './components/FollowUps'
import { Jewellery } from './components/Jewellery'
import { Loans } from './components/Loans'
import { Notes } from './components/Notes'
import { Overview } from './components/Overview'
import { PaymentDialog } from './components/PaymentDialog'
import { ProfileHeader } from './components/ProfileHeader'
import { ReceiptDialog } from './components/ReceiptDialog'
import { SmartTimeline } from './components/SmartTimeline'
import { Summary } from './components/Summary'
import { Transactions } from './components/Transactions'
import { quickActions, tabs, type Dialog, type TabName } from './constants/options'
import type { Alert } from './content/alerts'
import { statementOf } from './content/statement'
import { useAlerts, useKnownCustomers, useProfile } from './hooks/use-profile'
import { useProfileKeys } from './hooks/use-profile-keys'
import './components/profile.css'

export function ProfilePage({ loan }: { loan: Loan }) {
  const profile = useProfile(loan)
  const alerts = useAlerts(profile)
  const known = useKnownCustomers()
  const loans = useWorkspace((s) => s.branch.loans)
  const options = useTheme((s) => s.options)
  const { go } = useTabNavigation()
  const { full, toggle } = useFullscreen()
  const [chosen, setTab] = useState<TabName>('overview')
  const [all, showAll] = useState(false)
  const [dialog, setDialog] = useState<{
    name: Dialog
    loan?: string
    other?: string
  }>()
  const [receipt, showReceipt] = useState<string>()
  const beginner = options.experience === 'Beginner'
  const enabled = tabs.filter((tab) => !('option' in tab) || options[tab.option])
  const visible = enabled.filter((tab) => !beginner || all || !('extra' in tab))
  // Alerts and shortcuts can open a section that beginner mode leaves out at first.
  const tab = enabled.some((t) => t.id === chosen) ? chosen : 'overview'
  const shown = enabled.filter((t) => visible.includes(t) || t.id === tab)
  const close = () => setDialog(undefined)

  function show(next: TabName) {
    if (enabled.some((t) => t.id === next)) setTab(next)
    else toast.info('This section is turned off in Appearance, Customers.')
  }
  function newLoan() {
    useNewLoan.getState().start(loan.customer.id)
    go('/loans/new')
  }
  function run(alert: Alert) {
    show(alert.tab)
    if (alert.id === 'approvals')
      useApprovals.setState({
        focus: profile.requests.find((r) => r.status === 'Pending')?.id,
      })
    if (!alert.dialog) return
    const key = alert.id.replace(/^[a-z]+-/, '')
    setDialog({
      name: alert.dialog,
      loan: isPayment(alert.dialog) ? key : undefined,
      other: alert.dialog === 'compare' ? key : undefined,
    })
  }
  function move(step: number) {
    const index = loans.indexOf(loan)
    go(customerId(loans[(index + step + loans.length) % loans.length].customer.id))
  }
  useProfileKeys((index) => {
    if (shown[index]) setTab(shown[index].id)
  }, move)

  const content = {
    overview: (
      <Overview
        profile={profile}
        available={enabled.map((t) => t.id)}
        show={show}
        receipt={showReceipt}
      />
    ),
    loans: (
      <Loans
        profile={profile}
        pay={(name, reference) => setDialog({ name, loan: reference })}
      />
    ),
    jewellery: (
      <Jewellery
        loan={loan}
        profile={profile}
      />
    ),
    transactions: (
      <Transactions
        profile={profile}
        receipt={showReceipt}
      />
    ),
    documents: (
      <Documents
        loan={loan}
        profile={profile}
        upload={() => setDialog({ name: 'document' })}
      />
    ),
    timeline: (
      <SmartTimeline
        profile={profile}
        receipt={showReceipt}
        show={show}
      />
    ),
    followups: (
      <FollowUps
        loan={loan}
        profile={profile}
        add={() => setDialog({ name: 'followup' })}
      />
    ),
    notes: (
      <Notes
        loan={loan}
        profile={profile}
      />
    ),
    approvals: <Approvals profile={profile} />,
    audit: <Audit profile={profile} />,
  }
  return (
    <main
      className="c360"
      data-full={full}
    >
      <ProfileHeader
        loan={loan}
        profile={profile}
        actions={
          <>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Previous customer"
              title="Previous customer ( [ )"
              onClick={() => move(-1)}
            >
              <ChevronLeft size={17} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Next customer"
              title="Next customer ( ] )"
              onClick={() => move(1)}
            >
              <ChevronRight size={17} />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDialog({ name: 'compare' })}
            >
              <GitCompare size={15} />
              Compare
            </Button>
            <ExportButton
              label="Statement"
              source={() => statementOf(profile)}
            />
            <Button
              variant="outline"
              size="icon"
              aria-label={full ? 'Exit full screen' : 'Full screen'}
              title={full ? 'Exit full screen' : 'Full screen'}
              onClick={toggle}
            >
              {full ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </Button>
          </>
        }
      />
      {options.customerActions && (
        <div
          className="c360-actions"
          role="group"
          aria-label="Customer actions"
        >
          {quickActions.map(({ label, icon: Icon, dialog: name }) => (
            <button
              key={label}
              disabled={isPayment(name) && !profile.open.length}
              onClick={() => (name ? setDialog({ name }) : newLoan())}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>
      )}
      {options.customerAlerts && (
        <Alerts
          alerts={alerts}
          run={run}
        />
      )}
      {options.customerSummary && <Summary profile={profile} />}
      <div className="c360-tabs">
        <TabGroup
          label="Customer sections"
          value={tab}
          onChange={(value) => setTab(value as TabName)}
          tabs={shown.map(({ id, label }) => ({ id, label, content: content[id] }))}
        />
        {beginner && !all && visible.length < enabled.length && (
          <button
            className="c360-more"
            onClick={() => showAll(true)}
          >
            Show all sections
          </button>
        )}
      </div>
      {isPayment(dialog?.name) && (
        <PaymentDialog
          kind={dialog.name}
          profile={profile}
          start={{ loan: dialog.loan }}
          close={close}
          sent={() => {
            close()
            show('approvals')
          }}
        />
      )}
      {dialog?.name === 'followup' && (
        <FollowUpDialog
          loan={loan}
          profile={profile}
          close={close}
        />
      )}
      {dialog?.name === 'details' && (
        <DetailsDialog
          loan={loan}
          profile={profile}
          known={known}
          close={close}
        />
      )}
      {dialog?.name === 'document' && (
        <DocumentDialog
          loan={loan}
          profile={profile}
          close={close}
        />
      )}
      {dialog?.name === 'compare' && (
        <CompareDialog
          first={[loan.customer.id, ...(dialog.other ? [dialog.other] : [])]}
          close={close}
        />
      )}
      {receipt && (
        <ReceiptDialog
          id={receipt}
          profile={profile}
          close={() => showReceipt(undefined)}
        />
      )}
    </main>
  )
}
