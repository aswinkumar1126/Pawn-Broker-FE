import { useState } from 'react'
import { toast } from 'sonner'
import { operator, type Loan } from '@/app/demo'
import { CurrencyInput, SelectField, TextField } from '@/components/form/fields'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/overlay'
import { HelpTip } from '@/features/guidance/components/HelpTip'
import { followUpKinds } from '../constants/options'
import { dateOf } from '../content/dates'
import { useCustomers } from '../hooks/use-customers'
import type { FollowUp, Profile } from '../types'

export function FollowUpDialog({
  loan,
  profile,
  close,
}: {
  loan: Loan
  profile: Profile
  close: () => void
}) {
  const change = useCustomers((s) => s.change)
  const [today] = useState(() => dateOf(Date.now()))
  const [kind, setKind] = useState<FollowUp['kind']>('Reminder')
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(today)
  const [time, setTime] = useState('')
  const [amount, setAmount] = useState('')
  const [ref, setRef] = useState(profile.open[0]?.loan.reference ?? '')
  const amountOk = !amount || /^\d{1,12}(\.\d{1,2})?$/.test(amount)
  const valid = !!title.trim() && date >= today && amountOk
  return (
    <Modal
      open
      title="Schedule follow-up"
      onOpenChange={close}
    >
      <form
        className="grid gap-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (!valid) return
          const item: FollowUp = {
            id: crypto.randomUUID(),
            kind,
            title: title.trim(),
            date,
            time,
            amount: kind === 'Commitment' ? amount : '',
            loan: ref,
            at: new Date().toISOString(),
            by: operator.name,
          }
          if (
            change(loan, (r) => ({ followUps: [item, ...r.followUps] }), {
              title: kind + ' scheduled',
              after: item.title + ' · ' + date,
              covered: true,
            })
          ) {
            toast.success(kind + ' scheduled.')
            close()
          }
        }}
      >
        <div className="c360-with-help">
          <SelectField
            label="Type"
            options={followUpKinds}
            value={kind}
            onChange={(e) => setKind(e.target.value as FollowUp['kind'])}
          />
          <HelpTip
            field
            topic="commitment"
          />
        </div>
        <TextField
          label="What needs to happen"
          required
          autoFocus
          maxLength={120}
          placeholder={
            kind === 'Commitment' ? 'Customer will pay the interest' : 'Call the customer'
          }
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <div className="grid grid-cols-2 gap-3">
          <TextField
            label="Date"
            type="date"
            required
            min={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            error={date && date < today ? 'Choose today or later.' : ''}
          />
          <TextField
            label="Time"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>
        {kind === 'Commitment' && (
          <CurrencyInput
            label="Amount promised"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        )}
        {profile.open.length > 0 && (
          <SelectField
            label="Loan"
            options={profile.open.map((h) => h.loan.reference)}
            value={ref}
            onChange={(e) => setRef(e.target.value)}
          />
        )}
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={close}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!valid}
          >
            Save follow-up
          </Button>
        </div>
      </form>
    </Modal>
  )
}
