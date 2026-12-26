import { useState } from 'react'
import { Check, Clock3, CornerUpLeft, X, CheckCheck } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { TextField, TextareaField } from '@/components/form/fields'
import { useDisplaySettings } from '@/features/settings/pages/appearance/hooks/use-display'
import { people } from '../constants/options'
import { assigned, eligible, latest } from '../content/workflow'
import { useApprovals } from '../hooks/use-approvals'
import type { Request, Decision } from '../types'

function Correction({ item }: { item: Request }) {
  const send = useApprovals((s) => s.send)
  const [amount, set] = useState(latest(item).amount)
  const [note, write] = useState('')
  const privateMode = useDisplaySettings((s) => s.settings.privacy)
  if (item.kind === 'New loan')
    return (
      <div className="text-sm">
        Open{' '}
        <Link
          className="font-semibold text-brand-ink underline"
          to="/loans/new"
        >
          New gold loan
        </Link>
        , select {item.reference} in Saved examples, correct the entry and resubmit.
      </div>
    )
  if (privateMode) return <p>Turn off privacy mode to edit this request.</p>
  return (
    <div className="grid gap-3">
      <TextField
        label="Corrected amount"
        value={amount}
        onChange={(e) => set(e.target.value)}
        inputMode="decimal"
      />
      <TextareaField
        label="Correction note"
        value={note}
        maxLength={500}
        onChange={(e) => write(e.target.value)}
      />
      <Button
        disabled={!note.trim()}
        onClick={() => {
          const { id, kind, reference } = item
          if (send({ id, kind, reference }, { ...latest(item), amount }, note))
            toast.success('Submitted for a new review.')
        }}
      >
        Resubmit for approval
      </Button>
    </div>
  )
}

export function Review({
  item,
  decide,
  close,
}: {
  item: Request
  decide: (action: Decision) => void
  close: () => void
}) {
  const person = useApprovals((s) => s.person)
  const { format, settings } = useDisplaySettings()
  const [version, show] = useState(item.versions.length - 1)
  const values = item.versions[version]
  const prior = item.versions[version - 1]
  const next = assigned(item)
  const canReview = eligible(item, person)
  const cells = (value: typeof values): Record<string, string> => ({
    Customer: value.name,
    Amount: format.money(value.amount),
    ...Object.fromEntries(
      Object.entries(value.details).map(([key, v]) => [
        key === 'Customer' ? 'Customer ID' : key,
        v,
      ]),
    ),
  })
  const after = cells(values)
  const before = prior ? cells(prior) : {}
  const display = (value: string) => (value ? (settings.privacy ? '••••••' : value) : '—')
  return (
    <section className="ap-review">
      <div className="ap-line">
        <h3>
          {item.kind} · {item.reference}
        </h3>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Close review"
          onClick={close}
        >
          <X size={16} />
        </Button>
      </div>
      <p className="ap-help">
        Made by {people[item.maker].name} · Version {item.versions.length}
      </p>
      <ol className="ap-route">
        {item.route.map((id, i) => (
          <li
            key={id}
            data-current={next === id}
          >
            <span>{i < item.step ? <Check size={13} /> : i + 1}</span>
            <div>
              {people[id].role}
              <small>
                {people[id].name} ·{' '}
                {i < item.step
                  ? 'Approved'
                  : i === item.step
                    ? item.status
                    : 'Not reached'}
              </small>
            </div>
          </li>
        ))}
      </ol>
      {item.status === 'Pending' && !canReview && next && (
        <p className="ap-notice">
          {person === item.maker ? 'Makers cannot approve their own requests. ' : ''}
          Choose {people[next].name} in Demo profile for this step.
        </p>
      )}
      {item.status === 'Returned' && (
        <div className="ap-notice">
          <strong>Changes requested</strong>
          <p className="my-2">{display(item.history.at(-1)?.note ?? '')}</p>
          {person === item.maker ? (
            <Correction item={item} />
          ) : (
            <p>Choose the Maker profile to correct and resubmit.</p>
          )}
        </div>
      )}
      <div className="ap-line">
        <h3>Compare details</h3>
        {item.versions.length > 1 && (
          <select
            aria-label="Review version"
            value={version}
            onChange={(e) => show(Number(e.target.value))}
          >
            {item.versions.map((_, i) => (
              <option
                key={i}
                value={i}
              >
                Version {i + 1}
              </option>
            ))}
          </select>
        )}
      </div>
      <p className="ap-help">
        {prior
          ? 'Changes from the previous submission are highlighted.'
          : 'First submission. There is no prior version.'}
      </p>
      <div className="ap-diff">
        <strong>Field</strong>
        <strong>Before</strong>
        <strong>Submitted</strong>
      </div>
      {[...new Set([...Object.keys(after), ...Object.keys(before)])].map((key) => (
        <div
          key={key}
          className="ap-diff"
          data-changed={!!prior && before[key] !== after[key]}
        >
          <span>{key}</span>
          <span>{display(before[key])}</span>
          <strong>{display(after[key])}</strong>
        </div>
      ))}
      <h3 className="mt-5">Approval timeline</h3>
      <ol className="ap-events">
        {item.history.map((event, i) => {
          const Icon =
            event.action === 'Rejected'
              ? X
              : event.action === 'Returned'
                ? CornerUpLeft
                : event.action === 'Approved'
                  ? CheckCheck
                  : Clock3
          return (
            <li key={i}>
              <span>
                <Icon size={14} />
              </span>
              <div>
                <strong>
                  {event.action} · {people[event.by].name}
                </strong>
                <small>
                  Version {event.version} {event.level ? '· Level ' + event.level : ''} ·{' '}
                  {format.timestamp(new Date(event.at).toISOString())}
                </small>
                {event.note && <p>{display(event.note)}</p>}
              </div>
            </li>
          )
        })}
      </ol>
      {canReview &&
        (version === item.versions.length - 1 ? (
          <div className="ap-actions">
            {(['Reject', 'Send back', 'Approve'] as const).map((action) => (
              <Button
                size="sm"
                key={action}
                variant={action === 'Approve' ? 'primary' : 'outline'}
                onClick={() => decide(action)}
              >
                {action}
              </Button>
            ))}
          </div>
        ) : (
          <Button onClick={() => show(item.versions.length - 1)}>
            Review latest version
          </Button>
        ))}
    </section>
  )
}
