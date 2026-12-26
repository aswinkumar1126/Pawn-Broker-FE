import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { weightUnit } from '@/lib/weight'
import { useWorkspace } from '@/app/workspace'
import { useActivity } from '@/app/activity'
import { Paperclip, NotebookPen } from 'lucide-react'
import { CalendarClock, CircleCheck, Clock3, FilePlus2, Gem, Wallet } from 'lucide-react'
import { Timeline, type TimelineEntry } from '@/components/ui/timeline'
import { type Loan } from '@/app/demo'

// Illustrative events for the sample drawer. Replace with dated API events when available.
export function LoanActivity({ loan, standalone }: { loan: Loan; standalone?: boolean }) {
  const format = useDisplay()
  const entry = useWorkspace((state) => (standalone ? undefined : state.entry))
  const events = useActivity((state) => state.events)
  const items: TimelineEntry[] = [
    {
      id: 'created',
      title: 'Application created',
      icon: FilePlus2,
      date: '2026-01-08T10:15:00+05:30',
    },
    {
      id: 'collateral',
      title: 'Jewellery recorded',
      icon: Gem,
      date: '2026-01-08T10:30:00+05:30',
      detail:
        loan.item +
        ' / ' +
        loan.purity +
        ' / ' +
        format.weight(loan.weight) +
        ' ' +
        weightUnit,
    },
  ]
  if (loan.status === 'Pending') {
    items.push({
      id: 'pending',
      title: 'Awaiting approval',
      icon: Clock3,
      date: '2026-01-08T10:40:00+05:30',
      detail: 'Requested amount ' + format.money(loan.amount),
    })
  } else {
    items.push({
      id: 'opened',
      title: 'Loan opened',
      icon: Wallet,
      date: '2026-01-08T11:00:00+05:30',
      detail: format.money(loan.amount),
    })
  }
  if (loan.status === 'Overdue')
    items.push({
      id: 'overdue',
      title: 'Marked overdue',
      icon: CalendarClock,
      date: '2026-04-12T09:00:00+05:30',
    })
  if (loan.status === 'Closed')
    items.push({
      id: 'closed',
      title: 'Loan closed',
      icon: CircleCheck,
      date: '2026-03-25T12:00:00+05:30',
    })
  if (entry) {
    if (entry.type === 'Loan opening')
      items.splice(0, items.length, {
        id: entry.id,
        title: 'Loan opened',
        icon: Wallet,
        date: entry.date,
      })
    else items.length = 0
  }
  for (const event of events
    .filter(
      (e) =>
        e.reference === loan.reference &&
        (!entry || e.entryId === entry.id || e.id === entry.id),
    )
    .reverse()) {
    items.push({
      id: event.id,
      date: event.date,
      title: event.title,
      icon: event.action ? Wallet : event.file ? Paperclip : NotebookPen,
      detail: (
        <div className="grid gap-1 break-all">
          <small>{event.author}</small>
          {event.amount && format.money(event.amount)}
          {event.note && <p className="whitespace-pre-wrap">{event.note}</p>}
          {event.file && (
            <button
              className="text-left text-brand-ink underline"
              onClick={() => {
                if (!event.file) return
                const link = document.createElement('a')
                link.href = URL.createObjectURL(event.file)
                link.download = event.file.name
                link.click()
                setTimeout(() => URL.revokeObjectURL(link.href), 1000)
              }}
            >
              {event.file.name}
            </button>
          )}
        </div>
      ),
    })
  }
  return (
    <section className="mt-5 border-t border-border pt-5">
      <h3 className="flex items-center justify-between text-base">
        {entry ? 'Transaction activity' : 'Loan activity'}{' '}
        <span className="text-xs font-normal text-muted-foreground">
          Sample events ({format.zone})
        </span>
      </h3>
      <Timeline items={items.reverse()} />
    </section>
  )
}
