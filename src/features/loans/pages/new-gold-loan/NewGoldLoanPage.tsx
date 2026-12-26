import { useWorkspace } from '@/app/workspace'
import { useCustomerLoans } from '@/features/customers/pages/profile/hooks/use-customer-list'
import { PageHeader } from '@/components/ui/page-header'
import { EntryExample } from './components/EntryExample'
import { useNewLoan } from './hooks/use-new-loan'

export function NewGoldLoanPage() {
  const branch = useWorkspace((state) => state.branch)
  const customers = useCustomerLoans().map((loan) => loan.customer)
  const { customer, visit } = useNewLoan()
  return (
    <main>
      <PageHeader
        title="New gold loan"
        description={
          branch.name + ' Branch · Demo only. Review a sample without creating a loan.'
        }
      />
      <EntryExample
        key={branch.name + visit}
        customers={customers}
        preferred={customer}
      />
    </main>
  )
}
