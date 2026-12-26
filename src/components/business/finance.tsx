import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { weightUnit } from '@/lib/weight'
import type { ReactNode } from 'react'

import { StatusBadge } from '@/components/ui/status-badge'

const loanTones = {
  Active: 'success',
  Pending: 'pending',
  Overdue: 'error',
  Closed: 'neutral',
} as const
export type LoanStatus = keyof typeof loanTones
export function LoanStatusBadge({ status }: { status: LoanStatus }) {
  return (
    <StatusBadge
      mode={loanTones[status]}
      label={status}
    />
  )
}

export function KycStatusBadge({
  status,
}: {
  status: 'Verified' | 'Pending' | 'Rejected'
}) {
  const tone = { Verified: 'verified', Pending: 'pending', Rejected: 'error' } as const
  return (
    <StatusBadge
      mode={tone[status]}
      label={'KYC ' + status}
    />
  )
}

export function CurrencyDisplay({ value }: { value: string }) {
  return <span className="tabular-nums">{useDisplay().money(value)}</span>
}

export function WeightDisplay({ value }: { value: string }) {
  return (
    <span className="tabular-nums">
      {useDisplay().weight(value)} {weightUnit}
    </span>
  )
}

type SummaryRow = { label: string; value: ReactNode }
export function FinancialSummary({ rows }: { rows: SummaryRow[] }) {
  return (
    <dl className="divide-y divide-border">
      {rows.map((row) => (
        <div
          className="flex justify-between gap-3 py-3"
          key={row.label}
        >
          <dt className="text-muted-foreground">{row.label}</dt>
          <dd className="min-w-0 text-right font-medium wrap-anywhere">{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}
