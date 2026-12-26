import { StatusBadge } from './status-badge'
import { DataState } from './data-state'
import { LoanStatusBadge, KycStatusBadge } from '@/components/business/finance'
import { useState } from 'react'
import { Button } from './button'
import { ConfirmDialog } from './overlay'

export default { title: 'UI/Feedback' }

export function States() {
  return (
    <>
      <DataState state="loading" />
      <DataState state="empty" />
      <DataState state="error" />
    </>
  )
}

export function Statuses() {
  return (
    <div className="flex flex-wrap gap-3">
      <LoanStatusBadge status="Active" />
      <LoanStatusBadge status="Overdue" />
      <KycStatusBadge status="Pending" />
      <KycStatusBadge status="Verified" />
    </div>
  )
}

export function Confirmation() {
  const [open, setOpen] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Confirm example</Button>
      {confirmed && <p role="status">Confirmed</p>}
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Continue?"
        description="This only changes the example."
        onConfirm={() => setConfirmed(true)}
      />
    </>
  )
}

export function Verification() {
  return (
    <div className="flex flex-wrap gap-2">
      {(
        ['verified', 'success', 'pending', 'error', 'warning', 'info', 'neutral'] as const
      ).map((mode) => (
        <StatusBadge
          key={mode}
          mode={mode}
          label={mode === 'verified' ? 'Mobile verified' : mode}
        />
      ))}
    </div>
  )
}
