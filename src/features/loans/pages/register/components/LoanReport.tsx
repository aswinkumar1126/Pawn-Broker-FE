import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { weightUnit } from '@/lib/weight'
import { type Loan } from '@/app/demo'
import { useWorkspace } from '@/app/workspace'
import DataTable, { type DataTableColumn } from '@/components/ui/data-table'
import { loanLines, type Line } from '../content/lines'
export function LoanReport({ loans }: { loans: Loan[] }) {
  const format = useDisplay()
  const columns: DataTableColumn<Line>[] = [
    { key: 'label', label: 'Loan ID', width: 155 },
    {
      key: 'customer',
      label: 'Customer',
      render: (row) => (row.loan ? format.customer(row.loan.customer.label) : ''),
    },
    { key: 'packet', label: 'Packet', render: (row) => row.loan?.packet },
    { key: 'item', label: 'Item', group: 'Collateral', render: (row) => row.loan?.item },
    {
      key: 'purity',
      label: 'Purity',
      group: 'Collateral',
      render: (row) => row.loan?.purity,
    },
    {
      key: 'weight',
      label: 'Net weight (' + weightUnit + ')',
      numeric: true,
      group: 'Collateral',
      render: (row) => (row.weight === undefined ? '' : format.weight(row.weight)),
    },
    {
      key: 'amount',
      label: 'Loan amount',
      numeric: true,
      tone: 'accent',
      render: (row) => (row.amount === undefined ? '' : format.money(row.amount)),
    },
  ]

  const inspect = useWorkspace((state) => state.inspect)
  const { rows, footer } = loanLines(loans)
  return (
    <DataTable
      aria-label="Loans by status"
      columns={columns}
      rows={rows}
      rowKind={(row) => row.kind}
      rowKey={(row) => row.label}
      onRowClick={(row) => {
        if (row.loan) inspect(row.loan)
      }}
      footerRows={footer}
      emptyMessage="No matching loans"
      maxHeight="60vh"
      size="lg"
      variant="white"
      striped
      hoverable
      subHeaderBorder
      columnColors
    />
  )
}
