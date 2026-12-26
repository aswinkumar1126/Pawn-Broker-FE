import { useMemo } from 'react'
import type { Loan } from '@/app/demo'
import { useWorkspace } from '@/app/workspace'
import {
  useDisplay,
  useDisplaySettings,
} from '@/features/settings/pages/appearance/hooks/use-display'
import { useApprovals } from '@/features/approvals/pages/desk/hooks/use-approvals'
import { useClock } from '@/features/approvals/pages/desk/hooks/use-reminders'
import { alertsFor, identityOf } from '../content/alerts'
import { buildProfile } from '../content/profile'
import { recordOf, useCustomers } from './use-customers'

export function useProfile(loan: Loan) {
  const branch = useWorkspace((s) => s.branch)
  const records = useCustomers((s) => s.records)
  const requests = useApprovals((s) => s.book.requests)
  const now = useClock((s) => s.now)
  const record = recordOf(records, loan)
  return useMemo(
    () => buildProfile(branch, loan, record, requests, now),
    [branch, loan, record, requests, now],
  )
}

export function useKnownCustomers() {
  const loans = useWorkspace((s) => s.branch.loans)
  const records = useCustomers((s) => s.records)
  return useMemo(
    () =>
      loans.map((loan) => {
        const record = recordOf(records, loan)
        return {
          id: loan.customer.id,
          details: record.details,
          identity: identityOf({ record }),
        }
      }),
    [loans, records],
  )
}

export function useAlerts(profile: ReturnType<typeof useProfile>) {
  const known = useKnownCustomers()
  const now = useClock((s) => s.now)
  const format = useDisplay()
  const privacy = useDisplaySettings((s) => s.settings.privacy)
  return useMemo(
    () => alertsFor(profile, known, now, format, privacy),
    [profile, known, now, format, privacy],
  )
}
