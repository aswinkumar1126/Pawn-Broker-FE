import { useApprovals } from '@/features/approvals/pages/desk/hooks/use-approvals'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { ArrowUpRight, Banknote, FilePlus2, PackageOpen } from 'lucide-react'
import { useWorkspace } from '@/app/workspace'
import { useActivity } from '@/app/activity'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/input'

export function QuickActions({ initial }: { initial?: 'Repayment' | 'Redemption' }) {
  const format = useDisplay()
  const { branch, open, inspect } = useWorkspace()
  const { log } = useActivity()
  const navigate = useNavigate()
  const [action, setAction] = useState(initial)
  const [ref, setRef] = useState('')
  const [value, setValue] = useState('')
  const [review, setReview] = useState(false)
  const loans = branch.loans.filter(
    (item) => item.status === 'Active' || item.status === 'Overdue',
  )
  const loan = loans.find((item) => item.reference === ref)
  const valid = loan && /^\d{1,10}(\.\d{1,2})?$/.test(value) && Number(value) > 0

  if (!action)
    return (
      <div className="grid gap-2">
        {(
          [
            { label: 'New gold loan', icon: FilePlus2, hint: 'Start a loan application' },
            { label: 'Repayment', icon: Banknote, hint: 'Prepare a collection entry' },
            {
              label: 'Redemption',
              icon: PackageOpen,
              hint: 'Review a pledge release request',
            },
          ] as const
        ).map(({ label, icon: Icon, hint }) => (
          <button
            key={label}
            className="flex items-center gap-3 rounded-xl border border-border p-4 text-left hover:bg-muted"
            onClick={() => {
              if (label === 'New gold loan') {
                open(null)
                void navigate({ to: '/loans/new' })
              } else setAction(label)
            }}
          >
            <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground">
              <Icon size={20} />
            </span>
            <span className="text-sm font-semibold">
              {label}
              <small className="block text-xs font-normal text-muted-foreground">
                {hint}
              </small>
            </span>
            <ArrowUpRight
              className="ml-auto"
              size={16}
            />
          </button>
        ))}
      </div>
    )
  return (
    <div className="grid gap-4 text-sm">
      <h3>
        {action} · {branch.name}
      </h3>
      <p className="text-muted-foreground">
        Demo only. This records a request in the session ledger and approval desk. No
        funds move and no jewellery is released.
      </p>
      <label>
        Loan
        <Select
          disabled={review}
          value={ref}
          onChange={(e) => {
            setRef(e.target.value)
            setValue('')
          }}
        >
          <option value="">Choose a loan</option>
          {loans.map((item) => (
            <option
              key={item.reference}
              value={item.reference}
            >
              {item.reference} · {format.customer(item.customer.label)}
            </option>
          ))}
        </Select>
      </label>
      {loan && (
        <p className="rounded-lg bg-muted p-3">
          {loan.item} · {loan.packet} · Original amount {format.money(loan.amount)}
        </p>
      )}
      <label>
        {action === 'Repayment' ? 'Repayment amount (₹)' : 'Proposed settlement (₹)'}
        <Input
          inputMode="decimal"
          placeholder="0.00"
          value={value}
          disabled={review}
          onChange={(e) => setValue(e.target.value)}
        />
      </label>
      {value && loan && !valid && (
        <p role="alert">Enter a positive amount with up to two decimal places.</p>
      )}
      <div className="flex justify-end gap-2">
        <Button
          variant="outline"
          onClick={() => {
            if (review) setReview(false)
            else setAction(undefined)
          }}
        >
          Back
        </Button>
        <Button
          disabled={!valid}
          onClick={() => {
            if (!loan || !valid) return
            if (!review) {
              setReview(true)
              return
            }
            const id = crypto.randomUUID()
            if (
              !useApprovals.getState().send(
                {
                  id,
                  reference: loan.reference + ' / ' + id.slice(0, 5).toUpperCase(),
                  kind: action,
                },
                {
                  amount: value,
                  name: loan.customer.label,
                  details: {
                    Loan: loan.reference,
                    Packet: loan.packet,
                    Customer: loan.customer.id,
                  },
                },
              )
            )
              return
            log(loan, {
              entryId: id,
              title: action + ' request recorded',
              action,
              amount: Number(value),
            })
            inspect(loan)
          }}
        >
          {review ? 'Record demo request' : 'Review request'}
        </Button>
      </div>
    </div>
  )
}
