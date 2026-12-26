import { create } from 'zustand'
import { useWorkspace } from '@/app/workspace'

type Store = { customer?: string; visit: number; start: (customer: string) => void }
/** Customer chosen on the profile page. Each start opens a fresh entry form. */
export const useNewLoan = create<Store>((set, get) => ({
  visit: 0,
  start: (customer) => set({ customer, visit: get().visit + 1 }),
}))
useWorkspace.subscribe((next, prev) => {
  if (next.branch !== prev.branch) useNewLoan.setState({ customer: undefined })
})
