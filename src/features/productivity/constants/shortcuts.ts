import { Calculator, History, Columns2, LockKeyhole } from 'lucide-react'
import type { WorkspaceOptions } from '@/theme/workspace'

export const shortcuts = [
  {
    key: 'showCalculator',
    label: 'Calculator',
    title: 'Financial calculator',
    icon: Calculator,
  },
  { key: 'showRecent', label: 'Recent', title: 'Recent records', icon: History },
  { key: 'showSplit', label: 'Split', title: 'Split workspace', icon: Columns2 },
  { key: 'showLock', label: 'Lock', title: 'Session lock', icon: LockKeyhole },
] as const

export function visibleShortcuts(options: WorkspaceOptions, tabsEnabled: boolean) {
  return shortcuts.filter(
    ({ key }) => options[key] && (key !== 'showSplit' || tabsEnabled),
  )
}
