import { create } from 'zustand'
import { toast } from 'sonner'
import { operator, type Loan } from '@/app/demo'
import { useWorkspace } from '@/app/workspace'
import { readRecords, readStars, writeRecords, writeStars } from '../api/session'
import { seed } from '../content/samples'
import type { CustomerRecord } from '../types'

type Audit = { title: string; before?: string; after?: string; covered?: boolean }
type Store = {
  records: Record<string, CustomerRecord>
  stars: string[]
  /** Chosen files by document ID. They stay in memory and clear on refresh. */
  files: Record<string, File>
  change: (
    loan: Loan,
    build: (record: CustomerRecord) => Partial<CustomerRecord>,
    audit?: Audit | Audit[],
  ) => boolean
  keep: (id: string, file?: File) => void
  star: (id: string) => void
}

function initial() {
  const { branch } = useWorkspace.getState()
  return { records: readRecords(branch), stars: readStars(branch), files: {} }
}
const seeds = new Map<string, CustomerRecord>()
export function recordOf(records: Store['records'], loan: Loan) {
  const { id } = loan.customer
  if (records[id]) return records[id]
  const sample = seeds.get(id) ?? seed(useWorkspace.getState().branch, loan)
  seeds.set(id, sample)
  return sample
}

export const useCustomers = create<Store>((set, get) => ({
  ...initial(),
  change(loan, build, audit = []) {
    const { records } = get()
    const record = recordOf(records, loan)
    const at = new Date().toISOString()
    const entries = [audit].flat().map((item) => ({
      before: '',
      after: '',
      ...item,
      id: crypto.randomUUID(),
      at,
      by: operator.name,
    }))
    const next = {
      ...records,
      [loan.customer.id]: {
        ...record,
        ...build(record),
        changes: [...entries, ...record.changes],
      },
    }
    if (!writeRecords(useWorkspace.getState().branch, next)) {
      toast.error('Could not save. The browser session storage is full or unavailable.')
      return false
    }
    set({ records: next })
    return true
  },
  keep(id, file) {
    const files = { ...get().files }
    if (file) files[id] = file
    else delete files[id]
    set({ files })
  },
  star(id) {
    const { stars } = get()
    const next = stars.includes(id) ? stars.filter((s) => s !== id) : [...stars, id]
    if (!writeStars(useWorkspace.getState().branch, next))
      toast.error('Could not store favourites on this device.')
    set({ stars: next })
  },
}))
useWorkspace.subscribe((next, prev) => {
  if (next.branch !== prev.branch) useCustomers.setState(initial())
})
