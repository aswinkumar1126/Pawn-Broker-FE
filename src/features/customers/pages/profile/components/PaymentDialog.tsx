import { useState } from 'react'
import Decimal from 'decimal.js'
import { toast } from 'sonner'
import { useActivity } from '@/app/activity'
import { FinancialSummary } from '@/components/business/finance'
import { AmountInWords } from '@/components/business/amount-in-words'
import { CurrencyInput, SelectField, TextField } from '@/components/form/fields'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/overlay'
import { useApprovals } from '@/features/approvals/pages/desk/hooks/use-approvals'
import { useClock } from '@/features/approvals/pages/desk/hooks/use-reminders'
import { latest } from '@/features/approvals/pages/desk/content/workflow'
import { HelpTip } from '@/features/guidance/components/HelpTip'
import { topics } from '@/features/guidance/content/topics'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { useTheme } from '@/theme/use-theme'
import { paymentModes, type PaymentKind } from '../constants/options'
import { balanceOf } from '../content/balance'
import { checkAmount, suggested } from '../content/payment'
import type { Profile } from '../types'

export type PaymentStart = { loan?: string; amount?: string; mode?: string }
const steps = ['Choose the loan', 'Enter the payment', 'Check and send']

export function PaymentDialog({
  kind,
  profile,
  start = {},
  close,
  sent,
}: {
  kind: PaymentKind
  profile: Profile
  start?: PaymentStart
  close: () => void
  sent: () => void
}) {
  const format = useDisplay()
  const now = useClock((s) => s.now)
  const experience = useTheme((s) => s.options.experience)
  const guided = experience === 'Beginner'
  const log = useActivity((s) => s.log)
  const { open } = profile
  const [ref, setRef] = useState(start.loan ?? open[0]?.loan.reference ?? '')
  const holding = open.find((h) => h.loan.reference === ref)
  const balance = holding && balanceOf(holding, now)
  const [amount, setAmount] = useState(
    start.amount ?? (balance ? suggested(kind, balance) : ''),
  )
  const [mode, setMode] = useState(start.mode ?? paymentModes[0])
  const [reference, setReference] = useState('')
  const [term, setTerm] = useState('12')
  // Guided entry has three steps. The other modes use one form and a check, or only the form.
  const [step, setStep] = useState(guided ? 0 : 1)
  const last = experience === 'Expert' ? 1 : 2
  if (!holding || !balance)
    return (
      <Modal
        open
        title={topics[kind].title}
        onOpenChange={close}
      >
        <p className="text-sm">This customer has no open loan.</p>
      </Modal>
    )
  const renewal = kind === 'Renewal'
  const problem = checkAmount(kind, amount, balance)
  const needsReference = mode !== 'Cash' && !(renewal && Number(amount) === 0)
  const ready = !problem && (!needsReference || !!reference.trim())
  const waiting = profile.requests.some(
    (r) => r.kind === kind && r.status === 'Pending' && latest(r).details.Loan === ref,
  )
  const after = !problem
    ? kind === 'Repayment'
      ? new Decimal(balance.principal).minus(amount).toNumber()
      : kind === 'Redemption'
        ? 0
        : balance.principal
    : undefined
  function pick(next: string) {
    setRef(next)
    const found = open.find((h) => h.loan.reference === next)
    if (found) setAmount(suggested(kind, balanceOf(found, now)))
  }
  function submit() {
    if (step === 1 && !ready) return
    if (step < last) {
      setStep(step + 1)
      return
    }
    if (!holding || !balance) return
    const id = crypto.randomUUID()
    const { loan } = holding
    const value = renewal ? String(balance.principal) : amount
    const details: Record<string, string> = {
      Loan: loan.reference,
      Packet: loan.packet,
      Customer: profile.customer.id,
      'Payment mode': mode,
    }
    if (needsReference) details['Payment reference'] = reference.trim()
    if (renewal) {
      details['Interest collected'] = amount
      details['New term'] = term + ' months'
    }
    if (
      !useApprovals.getState().send(
        {
          id,
          kind,
          reference: loan.reference + ' / ' + id.slice(0, 5).toUpperCase(),
        },
        { amount: value, name: profile.customer.label, details },
      )
    )
      return
    log(loan, {
      entryId: id,
      title: topics[kind].title + ' request recorded',
      action: kind,
      amount: Number(value),
    })
    toast.success(topics[kind].title + ' sent for approval.')
    sent()
  }
  const back = guided ? step > 0 : step > 1
  return (
    <Modal
      open
      title={topics[kind].title}
      description={
        guided
          ? 'Step ' + (step + 1) + ' of 3 · ' + steps[step]
          : 'Demo only. This sends a request to the approval desk. No money moves.'
      }
      onOpenChange={(value) => {
        if (!value) close()
      }}
    >
      <form
        className="grid gap-4 text-sm"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        {guided && (
          <p className="rounded-lg bg-accent p-3 text-accent-foreground">
            {step === 0
              ? topics[kind].text
              : step === 1
                ? kind === 'Repayment'
                  ? 'Enter how much of the principal the customer pays back today.'
                  : 'The amount is filled in from the balance below. Change it only if the customer pays a different amount.'
                : 'Read this back to the customer. A checker approves it before anything changes.'}
          </p>
        )}
        {step < 2 && (
          <SelectField
            label="Loan"
            options={open.map((h) => h.loan.reference)}
            value={ref}
            onChange={(e) => pick(e.target.value)}
          />
        )}
        {step < 2 && (
          <div className="rounded-xl bg-muted px-4 py-1">
            <FinancialSummary
              rows={[
                {
                  label: 'Principal left',
                  value: format.money(balance.principal),
                },
                { label: 'Interest due', value: format.money(balance.interest) },
                { label: 'Total to settle', value: format.money(balance.total) },
              ]}
            />
          </div>
        )}
        {step === 1 && (
          <>
            <div className="c360-with-help">
              <CurrencyInput
                label={renewal ? 'Interest collected now' : 'Amount received'}
                autoFocus
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                error={amount ? problem : ''}
              />
              <HelpTip
                field
                topic={kind}
              />
            </div>
            {renewal && (
              <SelectField
                label="New term in months"
                options={['6', '12', '18', '24']}
                value={term}
                onChange={(e) => setTerm(e.target.value)}
              />
            )}
            <div className="c360-with-help">
              <SelectField
                label="Payment mode"
                options={paymentModes}
                value={mode}
                onChange={(e) => setMode(e.target.value)}
              />
              <HelpTip
                field
                topic="paymentMode"
              />
            </div>
            {needsReference && (
              <TextField
                label="Payment reference"
                required
                maxLength={45}
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                hint="Transaction number from the bank or UPI app"
              />
            )}
          </>
        )}
        {step === 2 && (
          <div>
            <FinancialSummary
              rows={[
                { label: 'Loan', value: ref },
                {
                  label: renewal ? 'Interest collected now' : 'Amount received',
                  value: format.money(amount),
                },
                { label: 'Payment mode', value: mode },
                ...(needsReference
                  ? [{ label: 'Payment reference', value: reference.trim() }]
                  : []),
                ...(renewal ? [{ label: 'New term', value: term + ' months' }] : []),
              ]}
            />
            <AmountInWords value={amount} />
          </div>
        )}
        {step > 0 && after !== undefined && (
          <p className="text-xs text-muted-foreground">
            Principal left after approval: <strong>{format.money(after)}</strong>
          </p>
        )}
        {waiting && (
          <p
            role="status"
            className="text-xs text-destructive"
          >
            A request of this kind is already waiting for this loan.
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => (back ? setStep(step - 1) : close())}
          >
            {back ? 'Back' : 'Cancel'}
          </Button>
          <Button
            type="submit"
            disabled={step === 1 && !ready}
          >
            {step === last ? 'Send for approval' : guided ? 'Next' : 'Review'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
