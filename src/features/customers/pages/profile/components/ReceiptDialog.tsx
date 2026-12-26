import { FinancialSummary } from '@/components/business/finance'
import { ReceiptPreview } from '@/components/business/receipt-preview'
import { Modal } from '@/components/ui/overlay'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import type { Profile } from '../types'

export function ReceiptDialog({
  id,
  profile,
  close,
}: {
  id: string
  profile: Profile
  close: () => void
}) {
  const format = useDisplay()
  const holding = profile.holdings.find((h) => h.payments.some((p) => p.id === id))
  const payment = holding?.payments.find((p) => p.id === id)
  if (!holding || !payment) return null
  return (
    <Modal
      open
      title="Payment receipt"
      onOpenChange={close}
    >
      <ReceiptPreview title={'Receipt ' + payment.reference}>
        <FinancialSummary
          rows={[
            { label: 'Date', value: format.timestamp(payment.at) },
            {
              label: 'Customer',
              value:
                format.customer(profile.customer.label) + ' · ' + profile.customer.id,
            },
            { label: 'Loan ID', value: holding.loan.reference },
            { label: 'Payment', value: payment.kind },
            { label: 'Payment mode', value: payment.mode },
            { label: 'Interest', value: format.money(payment.interest) },
            { label: 'Principal', value: format.money(payment.principal) },
            {
              label: 'Total received',
              value: format.money(payment.interest + payment.principal),
            },
          ]}
        />
        <p className="mt-2 text-2xs">Sample receipt. Not a proof of payment.</p>
      </ReceiptPreview>
    </Modal>
  )
}
