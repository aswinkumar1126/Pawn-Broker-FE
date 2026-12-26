import { useTheme } from '@/theme/use-theme'
import { storagePrefix } from '@/app/storage'
import type { Entry } from '@/features/accounting/pages/ledger/types'
import { create } from 'zustand'
import { branches, type Loan, type Branch } from './demo'

export type Panel =
  | 'repayment'
  | 'redemption'
  | 'actions'
  | 'search'
  | 'theme'
  | 'notifications'
  | 'profile'
  | 'shortcuts'
  | 'navigation'
  | 'help'
  | 'record'
type State = {
  branch: Branch
  panel: Panel | null
  entry?: Entry
  record?: Loan
  read: string[]
  setBranch: (branch: Branch) => void
  toggleSidebar: () => void
  open: (panel: Panel | null) => void
  inspect: (loan: Loan, entry?: Entry) => void
  markRead: (loans: Loan[]) => void
}

function preference(key: string, value?: string) {
  try {
    if (value !== undefined) localStorage.setItem(storagePrefix + key, value)
    return localStorage.getItem(storagePrefix + key)
  } catch {
    return null
  }
}

const initialBranch = preference('branch')
export const useWorkspace = create<State>((set, get) => ({
  branch: branches.find((item) => item.name === initialBranch) ?? branches[0],
  panel: null,
  read: [],
  open: (panel) => set({ panel }),
  inspect: (record, entry) => set({ entry, record, panel: 'record' }),
  setBranch(branch) {
    preference('branch', branch.name)
    set({ branch, panel: null, record: undefined, entry: undefined })
  },
  toggleSidebar() {
    const { options, configure } = useTheme.getState()
    configure({
      sidebarMode: options.sidebarMode === 'Expanded' ? 'Hover expand' : 'Expanded',
    })
  },
  markRead(loans) {
    const next = new Set(get().read)
    for (const loan of loans) next.add(loan.reference)
    set({ read: [...next] })
  },
}))
