import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { useState } from 'react'
import DataTable, { type DataTableColumn } from '@/components/ui/data-table'
import { entries, type SampleEntry } from '../content/preview'

export function TableSample() {
  const format = useDisplay()
  const columns: DataTableColumn<SampleEntry>[] = [
    { key: 'reference', label: 'Ref.' },
    {
      key: 'name',
      label: 'Customer',
      render: (row) => (row.total ? row.name : format.customer(row.name)),
    },
    {
      key: 'amount',
      label: 'Amount',
      numeric: true,
      render: (row) => format.money(row.amount),
    },
  ]

  const [selected, select] = useState(1)
  return (
    <div className="table-sample">
      <div className="mb-3 flex items-center justify-between">
        <strong>Daily ledger</strong>
        <span className="text-xs text-muted-foreground">INR</span>
      </div>
      <DataTable
        aria-label="Sample ledger"
        columns={columns}
        rows={entries}
        rowKey={(r) => r.reference}
        maxHeight="318px"
        rowKind={(r) => (r.total ? 'subtotal' : 'data')}
        onRowClick={(_, index) => select(index)}
        isRowSelected={(_, index) => index === selected}
      />
      <p className="mt-3 text-xs text-muted-foreground">
        Select a row or scroll to check the header.
      </p>
    </div>
  )
}
