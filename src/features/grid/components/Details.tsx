import { ChevronRight } from 'lucide-react'
import type { ICellRendererParams } from 'ag-grid-community'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import type { Loan } from '@/app/demo'
import { weightUnit } from '@/lib/weight'
import { canShowColumn } from '../constants/access'
import DataTable from '@/components/ui/data-table'

export function DetailToggle<T>({
  data,
  eGridCell,
  open,
  toggle,
  label,
  render,
}: ICellRendererParams<T> & {
  open: boolean
  toggle: () => void
  label: string
  render: (row: T) => ReactNode
}) {
  const row = eGridCell.closest('.ag-row')
  return (
    <>
      <button
        className="detail-toggle"
        aria-expanded={open}
        aria-label={(open ? 'Collapse ' : 'Expand ') + label}
        onClick={(e) => {
          e.stopPropagation()
          toggle()
        }}
      >
        <ChevronRight size={14} />
      </button>
      {open &&
        row &&
        data &&
        createPortal(
          <section
            className="grid-detail"
            onClick={(e) => e.stopPropagation()}
          >
            {render(data)}
          </section>,
          row,
        )}
    </>
  )
}
export function LoanDetails({ loan }: { loan: Loan }) {
  const format = useDisplay()
  const items = loan.jewellery ?? [
    { quantity: 1, item: loan.item, purity: loan.purity, weight: loan.weight },
  ]
  return (
    <>
      <div className="tools-line">
        <strong>{loan.reference}</strong>
        <span>{format.customer(loan.customer.label)}</span>
        <span>{loan.packet}</span>
        {canShowColumn('amount') && (
          <span className="ml-auto">{format.money(loan.amount)}</span>
        )}
      </div>
      <DataTable
        aria-label={'Collateral ' + loan.reference}
        rows={items}
        size="sm"
        maxHeight="146px"
        striped
        columns={[
          { key: 'item', label: 'Item', group: 'Jewellery' },
          { key: 'purity', label: 'Purity', group: 'Jewellery' },
          { key: 'quantity', label: 'Qty', numeric: true },
          {
            key: 'weight',
            label: 'Net weight (' + weightUnit + ')',
            numeric: true,
            render: (item) => format.weight(item.weight),
          },
        ]}
      />
    </>
  )
}
