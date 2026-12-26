import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { ledgerSource } from './content/export'
import { gridExports } from '@/features/grid/content/exports'
import { ExportButton } from '@/features/report-export/components/ExportButton'
import { filteredRows, filterText } from '@/features/report-export/content/model'
import { useMemo, useRef } from 'react'
import type { GridApi } from 'ag-grid-community'
import { useState } from 'react'
import { useWorkspace } from '@/app/workspace'
import { useLedgerEntries } from './hooks/use-ledger-entries'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ui/page-header'
import { FilterToolbar } from '@/components/ui/filter-toolbar'
import { AdvancedGrid } from '@/features/grid/components/AdvancedGrid'
import { LoanDetails } from '@/features/grid/components/Details'
import { canShowColumn } from '@/features/grid/constants/access'
const entryKey = (row: Entry) => row.id
const entryDetails = (row: Entry) => <LoanDetails loan={row.loan} />
import type { ColDef, ICellRendererParams } from 'ag-grid-community'

import type { Entry } from './types'
function ledgerColumns(format: ReturnType<typeof useDisplay>) {
  const columns: ColDef<Entry>[] = [
    {
      headerName: 'Loan ID',
      field: 'loan.reference',
      cellRenderer: ({ data }: ICellRendererParams<Entry>) =>
        data && (
          <button
            className="font-semibold text-brand-ink"
            onClick={() => useWorkspace.getState().inspect(data.loan, data)}
          >
            {data.loan.reference}
          </button>
        ),
    },
    {
      headerName: 'Customer',
      field: 'loan.customer.label',
      valueFormatter: ({ value }) => format.customer(value),
      minWidth: 165,
    },
    {
      field: 'date',
      minWidth: 165,
      valueFormatter: ({ value }) => format.day(value),
    },
    { field: 'type', minWidth: 155 },
    { field: 'status', minWidth: 150 },
    {
      field: 'amount',
      type: 'numericColumn',
      minWidth: 145,
      valueFormatter: ({ value }) => format.money(value),
    },
  ]
  return columns
}
export function LedgerPage() {
  const format = useDisplay()
  const columns = useMemo(() => ledgerColumns(format), [format])
  const { branch, inspect, open } = useWorkspace()

  const api = useRef<GridApi<Entry> | null>(null)
  const [query, search] = useState('')
  const entries = useLedgerEntries()
  return (
    <main>
      <PageHeader
        title="Transaction ledger"
        description={branch.name + ' Branch · Sample openings and session requests'}
        actions={<Button onClick={() => open('actions')}>Quick actions</Button>}
      />
      <FilterToolbar
        placeholder="Search customer, loan or entry type"
        query={query}
        onSearch={search}
      >
        <ExportButton
          choices={() => {
            const current = api.current
            return current && !current.isDestroyed()
              ? (gridExports.get(current)?.() ?? [])
              : []
          }}
          filters={() => filterText(api.current, query)}
          source={() => ledgerSource(filteredRows(api.current))}
        />
      </FilterToolbar>
      <AdvancedGrid<Entry>
        advanced={{
          scope: branch.costId + 'ledger',
          keyOf: entryKey,
          details: entryDetails,
          allowColumn: canShowColumn,
          query,
          onSearch: search,
        }}
        onGridReady={({ api: grid }) => {
          api.current = grid
        }}
        columnDefs={columns}
        rowData={entries}
        quickFilterText={query}
        height={520}
        ariaLabel="Transaction ledger"
        onRowClicked={({ data }) => {
          if (data) inspect(data.loan, data)
        }}
      />
    </main>
  )
}
