import { Copy, X, CheckCheck, Flag, Undo2 } from 'lucide-react'
import type { GridApi, IRowNode } from 'ag-grid-community'
import { totals } from '../content/engine'
import { copyCells, tableSlice } from '../content/selection'
import type { Field, Review } from '../types'
import type { ExportChoice } from '@/features/report-export/types'
import { ExportButton } from '@/features/report-export/components/ExportButton'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { weightUnit } from '@/lib/weight'
import { reviewId } from '../constants/options'
import { useState } from 'react'

export function SelectionBar<T>({
  api,
  fields,
  choices,
  filters,
  selected,
  update,
  undo,
  range,
  clear,
}: {
  api: GridApi<T>
  fields: Field[]
  choices: () => ExportChoice[]
  filters: () => string
  selected: IRowNode<T>[]
  update: (rows: T[], patch: Review) => void
  undo?: () => void
  range?: ReturnType<typeof tableSlice<T>>
  clear: () => void
}) {
  const format = useDisplay()
  const [aggregate, setAggregate] = useState('')
  const selection = selected.length > 0
  const slice = selection
    ? { columns: tableSlice(api, fields, undefined, true).columns, nodes: selected }
    : range
  if (!slice || !slice.nodes.length || !slice.columns.length) return null
  const numbers = slice.columns.filter((c) => c.numeric)
  const metric =
    numbers.find((c) => c.id === aggregate) ??
    numbers.find((c) => c.id === 'amount') ??
    numbers[0]
  const values = metric
    ? slice.nodes.flatMap((rowNode) => {
        const printed = api.getCellValue({
          rowNode,
          colKey: metric.id,
          useFormatter: true,
        })
        const raw = api.getCellValue({ rowNode, colKey: metric.id })
        return typeof raw === 'number' && !String(printed).includes('•') ? [raw] : []
      })
    : []
  const { sum, average } = totals(values)
  function display(value: number) {
    if (metric.id === 'amount') return format.money(value)
    if (metric.id === 'weight') return format.weight(value) + ' ' + weightUnit
    return String(value)
  }
  const rows = selected.flatMap((n) => (n.data ? [n.data] : []))
  return (
    <div
      className="grid-selection tools-line"
      role="region"
      aria-label="Selection tools"
    >
      <strong>
        {selection
          ? selected.length + ' selected'
          : slice.nodes.length * slice.columns.length + ' cells'}
      </strong>
      {values.length > 0 && (
        <>
          {numbers.length > 1 ? (
            <select
              aria-label="Summarize column"
              value={metric.id}
              onChange={(e) => setAggregate(e.target.value)}
            >
              {numbers.map((c) => (
                <option
                  key={c.id}
                  value={c.id}
                >
                  {c.label}
                </option>
              ))}
            </select>
          ) : (
            <span>{metric.label}</span>
          )}
          <span>
            Sum <b>{display(sum)}</b>
          </span>
          <span>
            Avg <b>{display(average)}</b>
          </span>
        </>
      )}
      <div className="tools-line ml-auto">
        {selection && fields.some((f) => f.id === reviewId) && (
          <>
            <button
              className="grid-tool"
              onClick={() => update(rows, { state: 'Reviewed' })}
            >
              <CheckCheck size={14} />
              Review
            </button>
            <button
              className="grid-tool"
              onClick={() => update(rows, { state: 'Flagged' })}
            >
              <Flag size={14} />
              Flag
            </button>
          </>
        )}
        {undo && (
          <button
            className="grid-icon"
            aria-label="Undo review change"
            onClick={undo}
          >
            <Undo2 size={15} />
          </button>
        )}
        <button
          className="grid-tool"
          onClick={() => void copyCells(api, slice)}
        >
          <Copy size={14} />
          Copy
        </button>
        <ExportButton
          label={selection ? 'Export selected' : 'Export range'}
          choices={choices}
          filters={filters}
          initial={selection ? 'selected' : 'range'}
        />
        <button
          className="grid-icon"
          aria-label="Clear selection"
          onClick={clear}
        >
          <X size={15} />
        </button>
      </div>
    </div>
  )
}
