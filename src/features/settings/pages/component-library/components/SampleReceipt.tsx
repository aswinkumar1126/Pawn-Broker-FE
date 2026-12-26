import { AmountInWords } from '@/components/business/amount-in-words'
import {
  LoanStatusBadge,
  FinancialSummary,
  CurrencyDisplay,
  WeightDisplay,
} from '@/components/business/finance'
import { ReceiptPreview } from '@/components/business/receipt-preview'
import { Modal } from '@/components/ui/overlay'
import type { SampleLoan } from '../types'

export function SampleReceipt({ loan, close }: { loan: SampleLoan; close: () => void }) {
  return (
    <Modal
      open
      title="Loan summary"
      onOpenChange={(open) => {
        if (!open) close()
      }}
    >
      <ReceiptPreview title={'Sample only · ' + loan.reference}>
        <FinancialSummary
          rows={[
            { label: 'Customer', value: loan.customer },
            { label: 'Jewellery', value: loan.item },
            { label: 'Weight', value: <WeightDisplay value={String(loan.weight)} /> },
            { label: 'Amount', value: <CurrencyDisplay value={String(loan.amount)} /> },
            { label: 'Status', value: <LoanStatusBadge status={loan.status} /> },
          ]}
        />
        <AmountInWords value={String(loan.amount)} />
      </ReceiptPreview>
    </Modal>
  )
}
