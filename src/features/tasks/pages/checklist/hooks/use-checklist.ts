import { useEffect } from 'react'
import { create } from 'zustand'
import { toast } from 'sonner'
import { useWorkspace } from '@/app/workspace'
import { useApprovals } from '@/features/approvals/pages/desk/hooks/use-approvals'
import { useClock } from '@/features/approvals/pages/desk/hooks/use-reminders'
import { dateOf } from '@/features/customers/pages/profile/content/dates'
import {
  recordOf,
  useCustomers,
} from '@/features/customers/pages/profile/hooks/use-customers'
import { readDay, writeDay } from '../api/day'
import { total } from '../constants/items'
import type { Day } from '../types'

const load = () => readDay(useWorkspace.getState().branch, dateOf(Date.now()))
const useDay = create<{ day: Day }>(() => ({ day: load() }))
useWorkspace.subscribe((next, prev) => {
  if (next.branch !== prev.branch) useDay.setState({ day: load() })
})

export function useChecklist() {
  const day = useDay((s) => s.day)
  const today = useClock((s) => dateOf(s.now))
  const loans = useWorkspace((s) => s.branch.loans)
  const records = useCustomers((s) => s.records)
  const approvals = useApprovals(
    (s) => s.book.requests.filter((r) => r.status === 'Pending').length,
  )
  useEffect(() => {
    if (day.date !== today) useDay.setState({ day: load() })
  }, [day.date, today])
  const followUps = loans.flatMap((loan) =>
    recordOf(records, loan)
      .followUps.filter((item) => !item.done && item.date <= today)
      .map((item) => ({ item, loan })),
  )
  function update(patch: Partial<Day>) {
    const next = { ...day, ...patch }
    useDay.setState({ day: next })
    if (!writeDay(useWorkspace.getState().branch, next))
      toast.error('Could not store the checklist on this device.')
  }
  return {
    day,
    update,
    followUps,
    total,
    finished: day.done.length,
    overdue: loans.filter((loan) => loan.status === 'Overdue'),
    approvals,
    toggle: (id: string) =>
      update({
        done: day.done.includes(id)
          ? day.done.filter((item) => item !== id)
          : [...day.done, id],
      }),
  }
}
