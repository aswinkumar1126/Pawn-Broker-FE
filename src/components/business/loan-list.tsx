import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { weightUnit } from '@/lib/weight'
import { MobileStatusBadge } from './mobile-status'
import { useMemo } from 'react'
import type { ColDef, GridApi, ICellRendererParams } from 'ag-grid-community'
import { Gem, Link2, CircleDot, Orbit } from 'lucide-react'
import { type Loan } from '@/app/demo'
import { useWorkspace } from '@/app/workspace'
import { CustomerLink } from '@/features/customers/pages/profile/components/CustomerLink'
import { LoanStatusBadge, KycStatusBadge } from './finance'
import { AdvancedGrid } from '@/features/grid/components/AdvancedGrid'
import { LoanDetails } from '@/features/grid/components/Details'
import { canShowColumn } from '@/features/grid/constants/access'
const loanKey = (loan: Loan) => loan.reference
const renderLoan = (loan: Loan) => <LoanDetails loan={loan} />

const rowStyle = { cursor: 'pointer' }
const pageSizes = [10, 25, 50]
const icons: Record<string, typeof Gem> = { Chain: Link2, Ring: CircleDot, Bangle: Orbit }
type View = 'recent' | 'register' | 'customers'

function Jewellery({ data }: ICellRendererParams<Loan>) {
  if (!data) return null
  const Icon = icons[data.item] ?? Gem
  return (
    <div className="flex h-full items-center gap-2">
      <span className="grid size-7 place-items-center rounded-lg bg-muted">
        <Icon size={15} />
      </span>
      {data.item} · {data.purity}
    </div>
  )
}

function columns(
  format: ReturnType<typeof useDisplay>,
  view: View,
  inspect: (loan: Loan) => void,
): ColDef<Loan>[] {
  const reference: ColDef<Loan> = {
    field: 'reference',
    headerName: 'Loan ID',
    minWidth: view === 'recent' ? 94 : 122,
    cellRenderer: ({ data }: ICellRendererParams<Loan>) =>
      data && (
        <button
          className="font-semibold text-brand-ink hover:underline"
          onClick={(event) => {
            event.stopPropagation()
            inspect(data)
          }}
        >
          {data.reference}
        </button>
      ),
  }
  const customer: ColDef<Loan> = {
    field: 'customer.label',
    valueFormatter: ({ value }) => format.customer(value),
    headerName: 'Customer',
    minWidth: 155,
    flex: 1.3,
  }
  const status: ColDef<Loan> = {
    field: 'status',
    minWidth: 132,
    cellRenderer: ({ data }: ICellRendererParams<Loan>) =>
      data && <LoanStatusBadge status={data.status} />,
  }
  if (view === 'customers')
    return [
      {
        ...customer,
        cellRenderer: ({ data }: ICellRendererParams<Loan>) =>
          data && (
            <CustomerLink
              id={data.customer.id}
              className="font-semibold text-brand-ink hover:underline"
            >
              {format.customer(data.customer.label)}
            </CustomerLink>
          ),
      },
      { field: 'customer.id', headerName: 'Customer ID' },
      {
        field: 'customer.phone',
        headerName: 'Phone',
        valueFormatter: ({ value }) => format.phone(value),
      },
      {
        field: 'customer.mobileStatus',
        headerName: 'Mobile status',
        minWidth: 158,
        valueGetter: ({ data }) => data?.customer.mobileStatus ?? 'Unverified',
        cellRenderer: ({ data }: ICellRendererParams<Loan>) =>
          data && (
            <MobileStatusBadge
              compact
              status={data.customer.mobileStatus}
            />
          ),
      },
      {
        field: 'customer.kyc',
        minWidth: 158,
        headerName: 'KYC',
        cellRenderer: ({ data }: ICellRendererParams<Loan>) =>
          data && <KycStatusBadge status={data.customer.kyc} />,
      },
      reference,
      status,
    ]
  return [
    reference,
    customer,
    {
      field: 'item',
      headerName: 'Jewellery',
      minWidth: 170,
      cellRenderer: Jewellery,
      valueFormatter: ({ data }) => (data ? data.item + ' · ' + data.purity : ''),
    },
    {
      field: 'weight',
      headerName: 'Net weight',
      type: 'numericColumn',
      minWidth: 140,
      valueFormatter: ({ data }) =>
        data ? format.weight(data.weight) + ' ' + weightUnit : '',
    },
    {
      field: 'amount',
      type: 'numericColumn',
      minWidth: 138,
      cellClass: 'ag-right-aligned-cell font-semibold tabular-nums',
      valueFormatter: ({ data }) => (data ? format.money(data.amount) : ''),
    },
    status,
    ...(view === 'register' ? [{ field: 'packet' as const }] : []),
  ]
}

type Props = {
  query?: string
  onSearch?: (value: string) => void
  loans: Loan[]
  view?: View
  onRowsChange?: (rows: Loan[]) => void
  onReady?: (api: GridApi<Loan>) => void
}
export function LoanList({
  query,
  onSearch,
  loans,
  view = 'recent',
  onReady,
  onRowsChange,
}: Props) {
  const inspect = useWorkspace((state) => state.inspect)
  const branch = useWorkspace((s) => s.branch.costId)
  const recent = view === 'recent'
  const format = useDisplay()
  const defs = useMemo(() => columns(format, view, inspect), [format, view, inspect])
  const defaults = useMemo(
    () => ({ sortable: true, resizable: true, filter: !recent, flex: 1, minWidth: 125 }),
    [recent],
  )
  return (
    <AdvancedGrid<Loan>
      advanced={
        recent
          ? undefined
          : {
              scope: branch + view,
              keyOf: loanKey,
              details: renderLoan,
              allowColumn: canShowColumn,
              register: view === 'register',
              query,
              onSearch,
            }
      }
      ariaLabel={
        recent
          ? 'Recent loans'
          : view === 'customers'
            ? 'Customer directory'
            : 'Loan register'
      }
      columnDefs={defs}
      rowData={loans}
      getRowId={({ data }) => data.reference}
      onModelUpdated={({ api }) => {
        if (!onRowsChange) return
        const visible: Loan[] = []
        api.forEachNodeAfterFilterAndSort((node) => {
          if (node.data) visible.push(node.data)
        })
        onRowsChange(visible)
      }}
      onGridReady={({ api }) => onReady?.(api)}
      onGridSizeChanged={({ api, clientWidth }) => {
        if (!recent) return
        api.setColumnsVisible(['item', 'weight'], clientWidth >= 825)
        api.setColumnsVisible(['status'], clientWidth >= 505)
      }}
      onRowClicked={({ data, event }) => {
        // The customer name is a link to the profile.
        if (event?.target instanceof Element && event.target.closest('a')) return
        if (data) inspect(data)
      }}
      onCellKeyDown={({ event, data }) => {
        if (event?.target instanceof Element && event.target.closest('a')) return
        if (data && event instanceof KeyboardEvent && event.key === 'Enter') inspect(data)
      }}
      rowStyle={rowStyle}
      defaultColDef={defaults}
      height={recent ? 285 : 568}
      pagination={!recent}
      paginationPageSize={10}
      paginationPageSizeSelector={pageSizes}
    />
  )
}
