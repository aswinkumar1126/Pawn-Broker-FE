import { StatusBadge } from '@/components/ui/status-badge'
import type { LoanState } from '../types'

const modes = {
  Active: 'success',
  Overdue: 'error',
  Pending: 'pending',
  Redeemed: 'info',
  Closed: 'neutral',
} as const
export function LoanStateBadge({ state }: { state: LoanState }) {
  return (
    <StatusBadge
      mode={modes[state]}
      label={state}
    />
  )
}
