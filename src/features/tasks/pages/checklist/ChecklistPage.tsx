import { Link } from '@tanstack/react-router'
import { useWorkspace } from '@/app/workspace'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { PageHeader } from '@/components/ui/page-header'
import { Checkbox } from '@/components/ui/choice'
import { CustomerLink } from '@/features/customers/pages/profile/components/CustomerLink'
import { noon } from '@/features/customers/pages/profile/content/dates'
import {
  useDisplay,
  useDisplaySettings,
} from '@/features/settings/pages/appearance/hooks/use-display'
import { Cash } from './components/Cash'
import { groups, type ItemId } from './constants/items'
import { cashResult, validCash } from './content/cash'
import { useChecklist } from './hooks/use-checklist'

export function ChecklistPage() {
  const branch = useWorkspace((s) => s.branch)
  const format = useDisplay()
  const privacy = useDisplaySettings((s) => s.settings.privacy)
  const { day, update, toggle, finished, total, followUps, approvals, overdue } =
    useChecklist()
  const { difference } = cashResult(day)
  const link = 'font-semibold text-brand-ink underline'
  const notes: Partial<Record<ItemId, React.ReactNode>> = {
    approvals: (
      <Link
        to="/approvals"
        className={link}
      >
        {approvals} waiting
      </Link>
    ),
    collections: (
      <Link
        to="/loans/overdue"
        className={link}
      >
        {overdue.length} overdue
      </Link>
    ),
    followups: followUps.length ? (
      <span className="flex flex-wrap gap-x-3">
        {followUps.map(({ item, loan }) => (
          <CustomerLink
            key={item.id}
            id={loan.customer.id}
            className={link}
          >
            {loan.customer.id}
            {!privacy && ' · ' + item.title}
          </CustomerLink>
        ))}
      </span>
    ) : (
      'Nothing is due'
    ),
  }
  // Cash items need their amounts first, so a tick always has a figure behind it.
  const blocked: Partial<Record<ItemId, string>> = {
    opening: validCash(day.opening) ? undefined : 'Enter the opening balance first',
    closing:
      difference === undefined
        ? 'Enter the closing count first'
        : difference && !day.remark.trim()
          ? 'Enter the reason for the difference first'
          : undefined,
  }
  return (
    <main>
      <PageHeader
        title="Daily checklist"
        description={branch.name + ' Branch · ' + format.day(noon(day.date))}
        actions={
          <Button
            variant="outline"
            size="sm"
            disabled={!finished}
            onClick={() => update({ done: [] })}
          >
            Clear ticks
          </Button>
        }
      />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card>
          <div className="mb-4 flex items-center gap-3 text-sm">
            <progress
              className="soft-meter flex-1"
              aria-label="Checklist progress"
              max={total}
              value={finished}
            />
            <strong>
              {finished} of {total} done
            </strong>
          </div>
          {groups.map((group) => (
            <section
              key={group.name}
              aria-label={group.name}
              className="mt-5"
            >
              <h2>{group.name}</h2>
              <ul className="mt-1 divide-y divide-border">
                {group.items.map(({ id, label }) => {
                  const done = day.done.includes(id)
                  const hint = done ? undefined : blocked[id]
                  return (
                    <li
                      key={id}
                      className="py-3"
                    >
                      <Checkbox
                        label={label}
                        checked={done}
                        disabled={!!hint}
                        onChange={() => toggle(id)}
                      />
                      {(hint || notes[id]) && (
                        <div className="mt-1 pl-6 text-xs text-muted-foreground">
                          {hint ?? notes[id]}
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </Card>
        <Card>
          <h2 className="mb-4">Cash in the drawer</h2>
          <Cash
            day={day}
            update={(patch) => {
              // A changed amount has to be checked and ticked again.
              const stale =
                'opening' in patch
                  ? ['opening', 'closing']
                  : 'remark' in patch
                    ? []
                    : ['closing']
              update({ ...patch, done: day.done.filter((id) => !stale.includes(id)) })
            }}
          />
          <p className="mt-4 text-xs text-muted-foreground">
            Stored on this device for today. The demo does not post it to the ledger.
          </p>
        </Card>
      </div>
    </main>
  )
}
