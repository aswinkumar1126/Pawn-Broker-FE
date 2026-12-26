import { CalendarCheck, CalendarClock, CircleCheck, HandCoins, Undo2 } from 'lucide-react'
import type { Loan } from '@/app/demo'
import { Button } from '@/components/ui/button'
import { DataState } from '@/components/ui/data-state'
import { StatusBadge } from '@/components/ui/status-badge'
import { useClock } from '@/features/approvals/pages/desk/hooks/use-reminders'
import {
  useDisplay,
  useDisplaySettings,
} from '@/features/settings/pages/appearance/hooks/use-display'
import { daysUntil, noon } from '../content/dates'
import { useCustomers } from '../hooks/use-customers'
import type { FollowUp, Profile } from '../types'

const icons = {
  Reminder: CalendarClock,
  Commitment: HandCoins,
  Appointment: CalendarCheck,
}
export function FollowUps({
  loan,
  profile,
  add,
}: {
  loan: Loan
  profile: Profile
  add: () => void
}) {
  const format = useDisplay()
  const privacy = useDisplaySettings((s) => s.settings.privacy)
  const now = useClock((s) => s.now)
  const change = useCustomers((s) => s.change)
  const list = [...profile.record.followUps].sort(
    (a, b) => Number(!!a.done) - Number(!!b.done) || a.date.localeCompare(b.date),
  )
  function toggle(item: FollowUp) {
    const done = item.done ? undefined : new Date().toISOString()
    change(
      loan,
      (r) => ({
        followUps: r.followUps.map((f) => (f.id === item.id ? { ...f, done } : f)),
      }),
      {
        title: item.kind + (done ? ' completed' : ' reopened'),
        after: item.title,
        covered: !!done,
      },
    )
  }
  return (
    <>
      <div className="c360-panel-head">
        <h2>Follow-ups</h2>
        <Button
          size="sm"
          onClick={add}
        >
          <CalendarClock size={15} />
          Schedule follow-up
        </Button>
      </div>
      {list.length ? (
        <ul className="ui-panel c360-list">
          {list.map((item) => {
            const Icon = icons[item.kind]
            const days = daysUntil(noon(item.date), now)
            const state = item.done
              ? (['success', 'Done'] as const)
              : days < 0
                ? ([
                    'error',
                    item.kind === 'Commitment' ? 'Not fulfilled' : 'Missed',
                  ] as const)
                : days === 0
                  ? (['warning', 'Today'] as const)
                  : (['info', 'In ' + days + (days === 1 ? ' day' : ' days')] as const)
            return (
              <li
                key={item.id}
                data-done={!!item.done}
              >
                <Icon size={18} />
                <span>
                  <strong>{privacy ? 'Details hidden' : item.title}</strong>
                  <small>
                    {item.kind} · {format.day(noon(item.date))}
                    {item.time && ', ' + item.time}
                    {item.amount && ' · ' + format.money(Number(item.amount))}
                    {item.loan && ' · ' + item.loan}
                  </small>
                </span>
                <StatusBadge
                  mode={state[0]}
                  label={state[1]}
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggle(item)}
                >
                  {item.done ? <Undo2 size={14} /> : <CircleCheck size={14} />}
                  {item.done ? 'Reopen' : 'Mark done'}
                </Button>
              </li>
            )
          })}
        </ul>
      ) : (
        <DataState
          state="empty"
          message="Nothing is scheduled for this customer"
        />
      )}
    </>
  )
}
