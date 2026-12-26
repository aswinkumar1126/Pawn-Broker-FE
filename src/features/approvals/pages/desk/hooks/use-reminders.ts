import { create } from 'zustand'
import { useEffect } from 'react'
import { toast } from 'sonner'
import { useApprovals } from './use-approvals'
import { overdue } from '../content/workflow'

export const useClock = create(() => ({ now: Date.now() }))
export function ApprovalReminders() {
  const requests = useApprovals((s) => s.book.requests)
  useEffect(() => {
    function check() {
      const now = Date.now()
      useClock.setState({ now })
      const due = requests.filter(
        (r) =>
          overdue(r, now) &&
          !r.history.some((e) => e.action === 'Reminder' && e.at >= r.due),
      )
      if (!due.length) return
      const current = useApprovals.getState()
      if (current.book.requests !== requests) return
      if (current.remind(due, now) && due.some((r) => now - r.due <= 60000))
        toast.info(
          due.length +
            ' overdue review' +
            (due.length === 1 ? '' : 's') +
            ' in Approval desk.',
          { id: 'approval-reminders' },
        )
    }
    check()
    const timer = setInterval(check, 60000)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [requests])
  return null
}
