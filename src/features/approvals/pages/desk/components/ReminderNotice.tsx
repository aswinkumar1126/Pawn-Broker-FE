import { useApprovals } from '../hooks/use-approvals'
import { useTabNavigation } from '@/features/workspace/hooks/use-navigation'
import { people } from '../constants/options'
import { AlarmClock } from 'lucide-react'

export function ReminderNotice() {
  const requests = useApprovals((s) => s.book.requests)
  const { go } = useTabNavigation()
  return requests
    .filter((r) => r.status === 'Pending' && r.history.at(-1)?.action === 'Reminder')
    .map((r) => (
      <button
        className="alert-item"
        key={r.id}
        onClick={() => {
          useApprovals.setState({ focus: r.id })
          go('/approvals')
        }}
      >
        <AlarmClock
          size={18}
          className="text-destructive"
        />
        <span>
          Review overdue · {r.reference}
          <small>
            Escalated to {people[r.route[r.step + 1] ?? 'head'].name} · Open approval desk
          </small>
        </span>
      </button>
    ))
}
