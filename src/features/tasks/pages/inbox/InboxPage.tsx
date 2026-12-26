import { Link } from '@tanstack/react-router'
import { useApprovals } from '@/features/approvals/pages/desk/hooks/use-approvals'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { useState } from 'react'
import { CircleCheck, Clock3, CornerUpLeft, TriangleAlert } from 'lucide-react'
import { useActivity } from '@/app/activity'
import { useWorkspace } from '@/app/workspace'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ui/page-header'

export function InboxPage() {
  const pendingCount = useApprovals(
    (s) => s.book.requests.filter((r) => r.status === 'Pending').length,
  )
  const format = useDisplay()
  const { branch, inspect } = useWorkspace()
  const { done, toggleTask } = useActivity()
  const [tab, setTab] = useState('Open')
  const groups = ['Open', 'Approvals', 'Follow-ups', 'Completed']
  function tasks(group: string) {
    return branch.alerts.filter((loan) => {
      if (done.includes(loan.reference)) return group === 'Completed'
      return (
        group === 'Open' ||
        group === (loan.status === 'Pending' ? 'Approvals' : 'Follow-ups')
      )
    })
  }
  return (
    <main>
      <PageHeader
        title="Task inbox"
        actions={
          <Link
            to="/approvals"
            className="rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-foreground"
          >
            Approval desk · {pendingCount} pending
          </Link>
        }
        description={
          branch.name + ' Branch · Completing a demo task does not change loan status.'
        }
      />
      <Card>
        <div className="mb-4 grid grid-cols-2 gap-2 sm:flex">
          {groups.map((group) => (
            <Button
              key={group}
              size="sm"
              variant={tab === group ? 'primary' : 'ghost'}
              aria-pressed={tab === group}
              onClick={() => setTab(group)}
            >
              {group} · {tasks(group).length}
            </Button>
          ))}
        </div>
        <div className="divide-y divide-border">
          {tasks(tab).map((loan) => {
            const pending = loan.status === 'Pending'
            const completed = done.includes(loan.reference)
            const Icon = completed ? CircleCheck : pending ? Clock3 : TriangleAlert
            return (
              <div
                className="grid grid-cols-2 items-center gap-3 py-4 sm:flex sm:gap-4"
                key={loan.reference}
              >
                <button
                  className="col-span-2 flex flex-1 items-center gap-3 text-left hover:text-brand-ink"
                  onClick={() => inspect(loan)}
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
                    <Icon size={18} />
                  </span>
                  <span className="text-sm font-semibold">
                    {pending ? 'Review application' : 'Follow up on overdue loan'}
                    <small className="block text-xs font-normal text-muted-foreground">
                      {format.customer(loan.customer.label)} · {loan.reference}
                    </small>
                  </span>
                </button>
                <strong className="text-sm">{format.money(loan.amount)}</strong>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleTask(loan)}
                >
                  {completed ? <CornerUpLeft size={15} /> : <CircleCheck size={15} />}
                  {completed ? 'Reopen' : 'Complete'}
                </Button>
              </div>
            )
          })}
        </div>
        {!tasks(tab).length && (
          <p className="py-12 text-center text-muted-foreground">
            No tasks in this view.
          </p>
        )}
      </Card>
    </main>
  )
}
