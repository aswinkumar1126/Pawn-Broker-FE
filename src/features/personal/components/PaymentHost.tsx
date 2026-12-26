import type { Loan } from '@/app/demo'
import { useWorkspace } from '@/app/workspace'
import { CustomerSearch } from '@/components/business/customer'
import { Modal } from '@/components/ui/overlay'
import { PaymentDialog } from '@/features/customers/pages/profile/components/PaymentDialog'
import { useCustomerLoans } from '@/features/customers/pages/profile/hooks/use-customer-list'
import { useProfile } from '@/features/customers/pages/profile/hooks/use-profile'
import { topics } from '@/features/guidance/content/topics'
import { usePayment, type PaymentRequest } from '../hooks/use-payment'
import '@/features/customers/pages/profile/components/profile.css'

const close = () => usePayment.setState({ request: undefined })
function Entry({ loan, request }: { loan: Loan; request: PaymentRequest }) {
  const profile = useProfile(loan)
  return (
    <PaymentDialog
      kind={request.kind}
      profile={profile}
      start={request}
      close={close}
      sent={close}
    />
  )
}

export function PaymentHost() {
  const request = usePayment((s) => s.request)
  const loans = useWorkspace((s) => s.branch.loans)
  const customers = useCustomerLoans()
    .filter((l) => l.status === 'Active' || l.status === 'Overdue')
    .map((l) => l.customer)
  if (!request) return null
  const loan = loans.find((l) => l.reference === request.loan)
  if (loan)
    return (
      <Entry
        loan={loan}
        request={request}
      />
    )
  return (
    <Modal
      open
      title={topics[request.kind].title}
      description="Choose the customer who is paying."
      onOpenChange={close}
    >
      <CustomerSearch
        customers={customers}
        value={null}
        onChange={(customer) => {
          const found = loans.find((l) => l.customer.id === customer?.id)
          if (found)
            usePayment.setState({ request: { ...request, loan: found.reference } })
        }}
      />
    </Modal>
  )
}
