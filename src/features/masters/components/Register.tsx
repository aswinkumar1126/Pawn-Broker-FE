import { useTheme } from '@/theme/use-theme'
import { rowHeight } from '@/theme/workspace'
import { Pencil } from 'lucide-react'
import { labelFor } from '../content/model'
import { useMemo } from 'react'
import type { ColDef, ICellRendererParams } from 'ag-grid-community'
import { AdvancedGrid } from '@/features/grid/components/AdvancedGrid'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { cell } from '../content/cell'
import type { Master, MasterRow } from '../types'
import type { Session } from '@/features/auth/pages/login/types'

const keyOf = (row: MasterRow) => row.id
export function Register({
  master,
  rows,
  open,
  edit,
  session,
  offset,
  query,
  onSearch,
}: {
  master: Master
  rows: MasterRow[]
  open: (id: string) => void
  edit?: (id: string) => void
  session: Session
  offset: number
  query: string
  onSearch: (value: string) => void
}) {
  const display = useDisplay()
  const size = useTheme((settings) => {
    if (settings.options.rowSize !== 'Auto') return rowHeight(settings)
    return settings.density === 'Compact' || settings.options.experience === 'Expert'
      ? 32
      : 38
  })
  const headerSize = Math.min(36, size)
  const columns = useMemo<ColDef<MasterRow>[]>(() => {
    const defs = master.columns.map((column, i): ColDef<MasterRow> => ({
      field: column.name,
      headerName: column.label,
      minWidth: i === 0 ? 170 : column.label.length > 10 ? 176 : 130,
      flex: i === 0 ? 1.6 : 1,
      type: column.format === 'number' ? 'numericColumn' : undefined,
      valueFormatter: (p) => (p.data ? cell(column, p.data, display) : ''),
      cellRenderer:
        i === 0
          ? ({ data }: ICellRendererParams<MasterRow>) =>
              data && (
                <span className="lm-record">
                  {edit && (
                    <button
                      className="lm-row-edit"
                      aria-label={'Edit ' + labelFor(master, data)}
                      title="Edit record"
                      onClick={(event) => {
                        event.stopPropagation()
                        edit(data.id)
                      }}
                    >
                      <Pencil size={13} />
                    </button>
                  )}
                  <button
                    className="font-semibold text-brand-ink hover:underline"
                    onClick={(e) => {
                      e.stopPropagation()
                      open(data.id)
                    }}
                  >
                    {cell(column, data, display)}
                  </button>
                </span>
              )
          : undefined,
    }))
    defs.splice(1, 0, {
      field: 'active',
      headerName: 'Status',
      minWidth: 115,
      valueFormatter: (p) => (p.value ? 'Active' : 'Inactive'),
      cellRenderer: ({ value }: ICellRendererParams<MasterRow>) => (
        <span
          className="lm-status"
          data-active={!!value}
        >
          {value ? 'Active' : 'Inactive'}
        </span>
      ),
    })
    return defs
  }, [master, display, open, edit])
  const context = useMemo(
    () => ({
      scope:
        (master.area === 'setup' ? 'Organization' : 'All branches') +
        ' · Loaded rows ' +
        (offset + 1) +
        '–' +
        (offset + rows.length),
      author: session.user,
    }),
    [session.user, offset, rows.length, master.area],
  )
  return (
    <AdvancedGrid<MasterRow>
      ariaLabel={master.title}
      advanced={{
        scope: 'catalog-' + session.user + '-' + master.resource,
        keyOf,
        query,
        onSearch,
        reportContext: context,
      }}
      columnDefs={columns}
      rowData={rows}
      onRowClicked={(e) => {
        // AG Grid can dispatch its row event before React handles the button.
        const target = e.event?.target
        if (target instanceof Element && target.closest('button')) return
        if (e.data) open(e.data.id)
      }}
      rowHeight={size}
      headerHeight={headerSize}
      height={Math.min(480, Math.max(4, rows.length) * size + headerSize + 18)}
    />
  )
}
