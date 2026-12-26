import { UserRound } from 'lucide-react'
import type { Loan } from '@/app/demo'
import { CustomerLink } from '@/features/customers/pages/profile/components/CustomerLink'
import { useWorkspace } from '@/app/workspace'
import { CustomerCard } from '@/components/business/customer'
import { LoanActivity } from '@/components/business/loan-activity'
import { FinancialSummary, LoanStatusBadge } from '@/components/business/finance'
import { RecordNotes } from '@/features/loans/pages/register/components/RecordNotes'
import { RecordPrint } from '@/features/settings/pages/printer-config/components/RecordPrint'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { PageHeader } from '@/components/ui/page-header'
import { weightUnit } from '@/lib/weight'

export default function RecordTab({ loan }: { loan: Loan }) {
  const branch = useWorkspace((s) => s.branch)
  const format = useDisplay()
  return (
    <main>
      <PageHeader
        title={loan.reference}
        description={branch.name + ' · ' + loan.customer.id}
        actions={<LoanStatusBadge status={loan.status} />}
      />
      <div className="record-layout">
        <section className="surface p-5">
          <CustomerCard customer={loan.customer} />
          <CustomerLink
            id={loan.customer.id}
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-brand-ink hover:underline"
          >
            <UserRound size={15} />
            Open customer profile
          </CustomerLink>
          <FinancialSummary
            rows={[
              { label: 'Packet', value: loan.packet },
              { label: 'Jewellery', value: loan.item + ' · ' + loan.purity },
              {
                label: 'Net weight',
                value: format.weight(loan.weight) + ' ' + weightUnit,
              },
              { label: 'Loan amount', value: format.money(loan.amount) },
            ]}
          />
          <RecordPrint
            loan={loan}
            branch={branch}
          />
        </section>
        <section className="surface p-5">
          <h2 className="text-base">Notes and activity</h2>
          <RecordNotes
            loan={loan}
            standalone
          />
          <LoanActivity
            loan={loan}
            standalone
          />
        </section>
      </div>
    </main>
  )
}
