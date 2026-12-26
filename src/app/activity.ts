import { create } from 'zustand'
import { operator, type Loan } from './demo'

type Action = 'Repayment' | 'Redemption' | 'Interest payment' | 'Renewal'
type EventInput = {
  title: string
  entryId?: string
  note?: string
  file?: File
  action?: Action
  amount?: number
}
export type Activity = EventInput & {
  id: string
  date: string
  author: string
  reference: string
}
type Store = {
  events: Activity[]
  done: string[]
  log: (loan: Loan, event: EventInput) => void
  toggleTask: (loan: Loan) => void
}

// Demo references are unique across branches. Files and events stay in this tab's memory.
export const useActivity = create<Store>((set, get) => ({
  events: [],
  done: [],
  log(loan, event) {
    const entry = {
      ...event,
      reference: loan.reference,
      author: operator.name,
      date: new Date().toISOString(),
      id: crypto.randomUUID(),
    }
    set((state) => ({ events: [entry, ...state.events] }))
  },
  toggleTask(loan) {
    const ref = loan.reference
    const { done, log } = get()
    const complete = done.includes(ref)
    set({ done: complete ? done.filter((id) => id !== ref) : [...done, ref] })
    log(loan, { title: complete ? 'Task reopened' : 'Task completed' })
  },
}))
