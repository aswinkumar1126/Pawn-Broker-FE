import { useApprovals } from '@/features/approvals/pages/desk/hooks/use-approvals'
import { latest } from '@/features/approvals/pages/desk/content/workflow'
import { useWorkspace } from '@/app/workspace'
import type { Entry } from '../types'
export function useLedgerEntries() {
  const branch = useWorkspace((s) => s.branch)
  const requests = useApprovals((s) => s.book.requests)
  const entries: Entry[] = requests.flatMap((r) => {
    if (r.kind === 'New loan' || r.kind === 'Loan review') return []
    const values = latest(r)
    const loan = branch.loans.find((l) => l.reference === values.details.Loan)
    return loan
      ? [
          {
            loan,
            id: r.id,
            type: r.kind,
            status: r.status,
            date: new Date(r.history[0].at).toISOString(),
            amount: Number(values.amount),
          },
        ]
      : []
  })
  for (const loan of branch.loans) {
    if (loan.status !== 'Pending')
      entries.push({
        loan,
        date: '2026-01-08T11:00:00+05:30',
        id: 'opening-' + loan.reference,
        type: 'Loan opening',
        amount: loan.amount,
        status: 'Sample entry',
      })
  }
  return entries
}
