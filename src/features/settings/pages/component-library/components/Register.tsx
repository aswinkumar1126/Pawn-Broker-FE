import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { weightUnit } from '@/lib/weight'
import { samplesSource } from '../content/export'
import { gridExports } from '@/features/grid/content/exports'
import { ExportButton } from '@/features/report-export/components/ExportButton'
import { filteredRows, filterText } from '@/features/report-export/content/model'
import { useMemo, useRef, useState } from 'react'

import { SampleReceipt } from './SampleReceipt'

import type { GridApi, ColDef, ICellRendererParams } from 'ag-grid-community'
import { AdvancedGrid } from '@/features/grid/components/AdvancedGrid'
import { gridBridges } from '@/features/grid/api/views'
const sampleKey = (loan: SampleLoan) => loan.reference
import { FilterToolbar } from '@/components/ui/filter-toolbar'
import { Card, CardHeader } from '@/components/ui/card'
import { Select } from '@/components/ui/input'
import { LoanStatusBadge } from '@/components/business/finance'

import { Button } from '@/components/ui/button'
import { loans } from '../content/samples'
import { statuses } from '../constants/options'
import type { SampleLoan } from '../types'

function buildColumns(
  format: ReturnType<typeof useDisplay>,
  open: (loan: SampleLoan) => void,
): ColDef<SampleLoan>[] {
  return [
    {
      field: 'reference',
      headerName: 'Loan ID',
      cellRenderer: ({ data }: ICellRendererParams<SampleLoan>) =>
        data ? (
          <button
            className="font-medium text-brand-ink underline underline-offset-4"
            onClick={() => open(data)}
          >
            {data.reference}
          </button>
        ) : null,
    },
    {
      field: 'customer',
      valueFormatter: ({ value }) => format.customer(value),
      minWidth: 160,
    },
    { field: 'item' },
    {
      field: 'weight',
      headerName: 'Weight (' + weightUnit + ')',
      type: 'numericColumn',
      valueFormatter: ({ data }) => (data ? format.weight(data.weight) : ''),
    },
    {
      field: 'amount',
      minWidth: 155,
      type: 'numericColumn',
      valueFormatter: ({ data }) => (data ? format.money(String(data.amount)) : ''),
    },
    {
      field: 'status',
      cellRenderer: ({ data }: ICellRendererParams<SampleLoan>) =>
        data ? <LoanStatusBadge status={data.status} /> : null,
    },
  ]
}
export function Register() {
  const format = useDisplay()
  const grid = useRef<GridApi<SampleLoan> | null>(null)
  const [selected, setSelected] = useState<SampleLoan | null>(null)
  const columns = useMemo(() => buildColumns(format, setSelected), [format])
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState(statuses[0])
  const filtered = loans.filter(
    (loan) => status === statuses[0] || loan.status === status,
  )
  return (
    <Card>
      <CardHeader
        title="Loan register"
        action={
          <ExportButton
            choices={() =>
              grid.current ? (gridExports.get(grid.current)?.() ?? []) : []
            }
            filters={() =>
              filterText(grid.current, query, status === statuses[0] ? '' : status)
            }
            source={() => samplesSource(filteredRows(grid.current))}
          />
        }
      />
      {selected && (
        <SampleReceipt
          loan={selected}
          close={() => setSelected(null)}
        />
      )}
      <FilterToolbar
        query={query}
        onSearch={setQuery}
        placeholder="Search sample loans"
      >
        <Select
          aria-label="Filter by status"
          value={status}
          className="w-auto"
          onChange={(event) => setStatus(event.target.value)}
        >
          {statuses.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </Select>
        <Button
          variant="outline"
          onClick={() => {
            setQuery('')
            setStatus(statuses[0])
            grid.current?.setFilterModel(null)
            if (grid.current) gridBridges.get(grid.current)?.clear()
          }}
        >
          Clear filters
        </Button>
      </FilterToolbar>
      <AdvancedGrid<SampleLoan>
        advanced={{ scope: 'sample', keyOf: sampleKey, query, onSearch: setQuery }}
        onGridReady={({ api }) => {
          grid.current = api
        }}
        columnDefs={columns}
        rowData={filtered}
        quickFilterText={query}
        height={340}
      />
    </Card>
  )
}
