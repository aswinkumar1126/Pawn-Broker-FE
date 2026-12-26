import { StatusBadge } from '@/components/ui/status-badge'

export type MobileStatus = 'Verified' | 'Pending' | 'Failed' | 'Unverified'
const modes = {
  Verified: 'verified',
  Pending: 'pending',
  Failed: 'error',
  Unverified: 'neutral',
} as const

export function MobileStatusBadge({
  status = 'Unverified',
  compact = false,
}: {
  status?: MobileStatus
  compact?: boolean
}) {
  const labels = {
    Verified: 'Mobile verified',
    Pending: 'Mobile verification pending',
    Failed: 'Mobile verification failed',
    Unverified: 'Mobile unverified',
  }
  const label = compact ? status : labels[status]
  return (
    <StatusBadge
      mode={modes[status]}
      label={label}
    />
  )
}
