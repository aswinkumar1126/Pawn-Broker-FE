import './grid.css'
import { useState, useMemo, useCallback, useEffect, useRef } from 'react'
import type { AgGridReactProps } from 'ag-grid-react'
import type {
  ColDef,
  GridApi,
  IRowNode,
  ICellRendererParams,
  CellClassParams,
} from 'ag-grid-community'
import {
  Columns3,
  ListFilter,
  Palette,
  Calculator,
  Scan,
  Maximize2,
  Minimize2,
  Undo2,
  ChevronsLeft,
  Keyboard,
  RotateCcw,
} from 'lucide-react'
import { toast } from 'sonner'
import { DataGrid } from '@/components/ui/data-grid'
import { useDisplaySettings } from '@/features/settings/pages/appearance/hooks/use-display'
import { useTheme } from '@/theme/use-theme'
import { rowHeight } from '@/theme/workspace'
import { ExportButton } from '@/features/report-export/components/ExportButton'
import { gridExports, exportChoices } from '../content/exports'
import { filterText } from '@/features/report-export/content/model'
import { controlId, noteId, reviewId, reviews as states } from '../constants/options'
import type { GridOptions, Review } from '../types'
import { defaultDesign, matches, matchesRule } from '../content/engine'
import { useDesign } from '../hooks/use-design'
import { useRange } from '../hooks/use-range'
import { DetailToggle } from './Details'
import { ColumnManager } from './ColumnManager'
import { DesignPanel, type DesignTool } from './DesignPanel'
import { SelectionBar } from './SelectionBar'
import { Views } from './Views'
import { Modal } from '@/components/ui/overlay'

type Props<T> = Omit<AgGridReactProps<T>, 'columnDefs'> & {
  height?: number
  ariaLabel?: string
  columnDefs: ColDef<T>[]
  advanced?: GridOptions<T>
}
const selection = {
  mode: 'multiRow',
  selectAll: 'filtered',
  enableClickSelection: false,
} as const
const selectionColumn = { width: 38, minWidth: 38, maxWidth: 38, resizable: false }
const detailHeight = 202

export function AdvancedGrid<T>(props: Props<T>) {
  const { advanced, ...rest } = props
  if (!advanced) return <DataGrid<T> {...rest} />
  return (
    <Workbench
      key={advanced.scope}
      {...rest}
      options={advanced}
    />
  )
}

function Workbench<T>({
  options,
  columnDefs: defs,
  ariaLabel = 'Records',
  height,
  ...props
}: Props<T> & { options: GridOptions<T> }) {
  const { keyOf, details } = options
  const [api, ready] = useState<GridApi<T>>()
  const [tool, open] = useState<DesignTool | 'Columns' | 'Help'>()
  const [full, fullscreen] = useState(false)
  const [selected, select] = useState<IRowNode<T>[]>([])
  const [expanded, expand] = useState<string[]>([])
  const [reviews, edit] = useState(new Map<string, Review>())
  const [previous, snapshot] = useState<Map<string, Review>>()
  const { fields, design, set, read, bridge } = useDesign(api, defs, options, reviews)
  const range = useRange(api, fields)
  const root = useRef<HTMLDivElement>(null)
  const preferredSize = useTheme(rowHeight)
  const size = props.rowHeight ?? preferredSize
  const { settings } = useDisplaySettings()
  const { filter, highlights, formulas } = design
  const maskCalculated = settings.privacy && (settings.amounts || settings.weights)
  const close = () => open(undefined)
  const update = useCallback(
    (rows: T[], patch: Review) => {
      const next = new Map(reviews)
      for (const row of rows) {
        const id = keyOf(row)
        next.set(id, { ...next.get(id), ...patch })
      }
      snapshot(reviews)
      edit(next)
    },
    [reviews, keyOf],
  )
  function undo() {
    if (previous) {
      edit(previous)
      snapshot(undefined)
    }
  }
  const columns = useMemo(() => {
    const extra: ColDef<T>[] = [
      {
        colId: reviewId,
        headerName: 'Review',
        minWidth: 140,
        editable: true,
        cellEditor: 'agSelectCellEditor',
        cellEditorParams: { values: [...states] },
        valueGetter: (p) => (p.data ? read(p.data)(reviewId) : ''),
        cellClassRules: {
          reviewed: (p) => p.value === 'Reviewed',
          flagged: (p) => p.value === 'Flagged',
        },
      },
      {
        colId: noteId,
        headerName: 'Review note',
        minWidth: 190,
        editable: true,
        cellEditor: 'agTextCellEditor',
        cellEditorParams: { maxLength: 120 },
        valueGetter: (p) => (p.data ? read(p.data)(noteId) : ''),
        valueFormatter: (p) => p.value || '',
        cellClass: 'review-note',
      },
    ]
    const calc: ColDef<T>[] = formulas.map((f) => ({
      colId: f.id,
      headerName: f.label,
      minWidth: 136,
      type: 'numericColumn',
      filter: 'agNumberColumnFilter',
      valueGetter: (p) => (p.data ? read(p.data)(f.id) : null),
      valueFormatter: (p) =>
        maskCalculated
          ? '••••••'
          : p.value == null
            ? ''
            : Number(p.value).toFixed(f.digits),
    }))
    const permitted = [...defs, ...calc, ...extra].filter((c) =>
      fields.some((f) => f.id === (c.colId ?? c.field)),
    )
    const result: ColDef<T>[] = permitted.map((c) => {
      const id = String(c.colId ?? c.field)
      return {
        ...c,
        cellClassRules: {
          ...c.cellClassRules,
          ...Object.fromEntries(
            ['Brand', 'Positive', 'Attention', 'Negative'].map((tone) => [
              'tone-' + tone,
              (p: CellClassParams<T>) => {
                if (!p.data) return false
                const get = read(p.data)
                return (
                  highlights.find(
                    (h) =>
                      (h.target === '*' || h.target === id) && matchesRule(h.when, get),
                  )?.tone === tone
                )
              },
            ]),
          ),
        },
      }
    })
    if (details)
      result.unshift({
        colId: controlId,
        headerName: '',
        width: 38,
        minWidth: 38,
        maxWidth: 38,
        flex: 0,
        lockPosition: 'left',
        suppressMovable: true,
        sortable: false,
        resizable: false,
        filter: false,
        cellClass: 'grid-expand',
        cellRenderer: (p: ICellRendererParams<T>) => {
          if (!p.data) return null
          const id = keyOf(p.data)
          return (
            <DetailToggle
              {...p}
              label={id}
              render={details}
              open={expanded.includes(id)}
              toggle={() =>
                expand((prev) =>
                  prev.includes(id) ? prev.filter((key) => key !== id) : [...prev, id],
                )
              }
            />
          )
        },
      })
    return result
  }, [defs, fields, formulas, highlights, read, expanded, details, keyOf, maskCalculated])

  const identify = useCallback(({ data }: { data: T }) => keyOf(data), [keyOf])
  const heightOf = useCallback(
    ({ data }: { data?: T }) =>
      size + (data && expanded.includes(keyOf(data)) ? detailHeight : 0),
    [size, expanded, keyOf],
  )
  const hasFilter = useCallback(() => filter.items.length > 0, [filter])
  const passes = useCallback(
    (node: IRowNode<T>) => !!node.data && matches(filter, read(node.data)),
    [filter, read],
  )
  const refreshSelection = useCallback((grid: GridApi<T>) => {
    const rows: IRowNode<T>[] = []
    grid.forEachNodeAfterFilterAndSort((n) => {
      if (n.isSelected()) rows.push(n)
    })
    select((prev) =>
      prev.length === rows.length && prev.every((r, i) => r === rows[i]) ? prev : rows,
    )
  }, [])
  useEffect(() => {
    if (!api || api.isDestroyed()) return
    api.resetRowHeights()
  }, [api, expanded, size])
  useEffect(() => {
    if (!api || api.isDestroyed()) return
    api.onFilterChanged()
    api.refreshCells({ force: true })
  }, [api, design, reviews])
  useEffect(() => {
    if (!full) return
    function escape(e: KeyboardEvent) {
      if (
        e.key === 'Escape' &&
        !root.current?.closest('[hidden]') &&
        !document.querySelector('[role="dialog"],.ag-popup,.ag-cell-inline-editing')
      )
        fullscreen(false)
    }
    window.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('keydown', escape)
    }
  }, [full])
  const activeRange = range.range && (range.mode || range.range.start !== range.range.end)
  const current = range.slice
  const selectedRange = activeRange ? range.range : undefined
  const choices = useCallback(() => {
    if (!api) return []
    const items = exportChoices(api, fields, ariaLabel, design, read, selectedRange)
    const context = options.reportContext
    if (!context) return items
    return items.map((item) => ({
      ...item,
      load: () => ({ ...item.load(), ...context, sample: false }),
    }))
  }, [api, fields, ariaLabel, design, read, selectedRange, options.reportContext])
  useEffect(() => {
    if (!api) return
    gridExports.set(api, choices)
    return () => {
      gridExports.delete(api)
    }
  }, [api, choices])
  const filters = () => filterText(api ?? null, options.query ?? '')

  useEffect(() => {
    if (!api || api.isDestroyed()) return
    const el = root.current
    const paint = () => {
      el?.querySelectorAll('.range-cell').forEach((cell) =>
        cell.classList.remove('range-cell'),
      )
      if (!current) return
      const ids = new Set(current.columns.map((c) => c.id))
      const indices = new Set(current.nodes.map((n) => n.rowIndex))
      el?.querySelectorAll<HTMLElement>('.ag-row[row-index] .ag-cell').forEach((cell) => {
        if (
          ids.has(cell.getAttribute('col-id') ?? '') &&
          indices.has(Number(cell.closest('[row-index]')?.getAttribute('row-index')))
        )
          cell.classList.add('range-cell')
      })
    }
    paint()
    api.addEventListener('bodyScrollEnd', paint)
    return () => {
      if (!api.isDestroyed()) api.removeEventListener('bodyScrollEnd', paint)
    }
  }, [api, current])
  const summary = bridge?.summary()
  const selectable = !!api && !api.isDestroyed()
  const tools = [
    {
      label: 'Advanced filters',
      text: 'Filters',
      icon: ListFilter,
      count: filter.items.length,
    },
    { label: 'Columns', text: 'Columns', icon: Columns3 },
    {
      label: 'Conditional formatting',
      text: 'Format',
      icon: Palette,
      count: highlights.length,
    },
    {
      label: 'Calculated columns',
      text: 'Calculate',
      icon: Calculator,
      count: formulas.length,
    },
  ] as const
  return (
    <div
      className="advanced-grid"
      ref={root}
      data-full={full}
      data-range={range.mode}
    >
      <div className="grid-bar tools-line">
        {full && <strong>{ariaLabel}</strong>}
        {tools.map(({ label, text, icon: Icon, ...item }) =>
          label === 'Calculated columns' && !fields.some((f) => f.numeric) ? null : (
            <button
              key={label}
              className="grid-tool"
              aria-label={label}
              title={label}
              disabled={!api}
              onClick={() => open(label)}
            >
              <Icon size={15} />
              {text}
              {'count' in item && !!item.count && <b>{item.count}</b>}
            </button>
          ),
        )}
        <button
          className="grid-tool"
          aria-pressed={range.mode}
          title="Select cells instead of opening records"
          onClick={() => {
            range.reset()
            range.toggle(!range.mode)
            api?.deselectAll()
          }}
        >
          <Scan size={15} />
          Range
        </button>
        {!options.register && bridge && (
          <Views
            scope={options.scope}
            query={options.query}
            search={options.onSearch}
            bridge={bridge}
          />
        )}
        <div className="tools-line ml-auto">
          {previous && (
            <button
              className="grid-icon"
              aria-label="Undo last edit"
              title="Undo last edit"
              onClick={undo}
            >
              <Undo2 size={15} />
            </button>
          )}
          {!!expanded.length && (
            <button
              className="grid-icon"
              title="Collapse all details"
              aria-label="Collapse all details"
              onClick={() => expand([])}
            >
              <ChevronsLeft size={15} />
            </button>
          )}
          <button
            className="grid-icon"
            aria-label="Grid shortcuts"
            title="Grid shortcuts"
            onClick={() => open('Help')}
          >
            <Keyboard size={16} />
          </button>
          <button
            className="grid-icon"
            title="Reset grid"
            aria-label="Reset grid"
            onClick={() => {
              set(defaultDesign)
              api?.setFilterModel(null)
              api?.resetColumnState()
              api?.deselectAll()
              range.reset()
              expand([])
            }}
          >
            <RotateCcw size={15} />
          </button>
          <button
            className="grid-icon"
            aria-label={full ? 'Exit fullscreen grid' : 'Fullscreen grid'}
            title={full ? 'Exit fullscreen' : 'Fullscreen'}
            onClick={() => fullscreen(!full)}
          >
            {full ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>
      </div>
      {summary && (
        <div className="grid-summary">
          <span>{summary}</span>
          <button onClick={() => bridge?.clear()}>Clear rules</button>
        </div>
      )}
      <div {...range.handlers}>
        <DataGrid<T>
          {...props}
          ariaLabel={ariaLabel}
          height={full ? Math.max(300, window.innerHeight - 190) : height}
          columnDefs={columns}
          maintainColumnOrder
          suppressDragLeaveHidesColumns
          rowSelection={selection}
          selectionColumnDef={selectionColumn}
          getRowId={identify}
          getRowHeight={heightOf}
          isExternalFilterPresent={hasFilter}
          doesExternalFilterPass={passes}
          suppressColumnVirtualisation={columns.length < 20}
          onGridReady={(e) => {
            ready(e.api)
            props.onGridReady?.(e)
          }}
          onSelectionChanged={(e) => refreshSelection(e.api)}
          onModelUpdated={(e) => {
            refreshSelection(e.api)
            props.onModelUpdated?.(e)
          }}
          onPaginationChanged={(e) => {
            if (e.newPage || e.newPageSize) range.reset()
          }}
          onRowDataUpdated={() => range.reset()}
          onSortChanged={() => range.reset()}
          onFilterChanged={() => range.reset()}
          onRowClicked={(e) => {
            const target = e.event?.target
            if (
              range.mode ||
              range.suppress.current ||
              (target instanceof Element &&
                target.closest(
                  '.ag-selection-checkbox,.ag-checkbox-input-wrapper,.grid-expand,.grid-detail,[col-id="grid-note"],[col-id="grid-review"]',
                ))
            )
              return
            props.onRowClicked?.(e)
          }}
          onCellKeyDown={(e) => {
            if (
              'column' in e &&
              [reviewId, noteId, controlId].includes(e.column.getColId())
            )
              return
            if (!range.mode) props.onCellKeyDown?.(e)
          }}
          readOnlyEdit
          stopEditingWhenCellsLoseFocus
          onCellEditRequest={(e) => {
            if (!e.data) return
            const value = String(e.newValue ?? '').trim()
            if (e.column.getColId() === noteId) {
              if (value.length > 120 || /^[=+@-]/.test(value)) {
                toast.error('Use plain text up to 120 characters.')
                return
              }
              update([e.data], { note: value })
            } else if (e.column.getColId() === reviewId && states.includes(e.newValue))
              update([e.data], { state: e.newValue })
          }}
        />
      </div>
      {selectable && (selected.length > 0 || activeRange) && (
        <SelectionBar
          fields={fields}
          choices={choices}
          filters={filters}
          api={api}
          selected={selected}
          update={update}
          undo={previous ? undo : undefined}
          range={current}
          clear={() => {
            api.deselectAll()
            range.reset()
          }}
        />
      )}
      <div className="grid-foot tools-line">
        <span>Double-click Review or Review note to edit · Session only</span>
        {selectable && (
          <ExportButton
            label="Export grid"
            choices={choices}
            filters={filters}
            initial="grid"
          />
        )}
      </div>
      {tool === 'Columns' && selectable && (
        <ColumnManager
          api={api}
          fields={fields}
          close={close}
        />
      )}
      {tool && tool !== 'Columns' && tool !== 'Help' && (
        <DesignPanel
          tool={tool}
          fields={fields}
          design={design}
          close={close}
          apply={(next) => {
            set(next)
            close()
          }}
        />
      )}
      <Modal
        open={tool === 'Help'}
        onOpenChange={close}
        title="Grid shortcuts"
      >
        <div className="grid gap-3 text-sm">
          <p>
            Use arrow keys to navigate. Enable Range to select without opening records.
            Drag across cells or hold Shift and press the arrow keys.
          </p>
          <p>
            Ctrl or ⌘ + C copies formatted values for a spreadsheet. Escape clears the
            range.
          </p>
          <p>
            Space selects a row. Use the checkboxes to review, flag, copy or export
            filtered selections.
          </p>
          <p>
            Double-click Review or Review note, or press F2. Enter commits, Escape
            cancels. Edits stay in this grid until you close the tab or refresh.
          </p>
          <p>
            Export grid uses visible columns in their current order. The page export keeps
            the standard report layout.
          </p>
        </div>
      </Modal>
    </div>
  )
}
