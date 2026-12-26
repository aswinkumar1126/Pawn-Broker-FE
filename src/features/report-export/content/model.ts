import { gridBridges } from '@/features/grid/api/views'
import type { GridApi } from 'ag-grid-community'
import type { Column, Report, Value, ReportRow } from '../types'

export function filteredRows<T>(api: GridApi<T> | null) {
  const rows: T[] = []
  api?.forEachNodeAfterFilterAndSort((node) => {
    if (node.data) rows.push(node.data)
  })
  return rows
}
export function data(...cells: Value[]): ReportRow {
  return { kind: 'data', cells }
}
export function display(value: Value, column: Column) {
  if (typeof value !== 'number' || !column.format) return String(value)
  const digits = column.digits ?? (column.format === 'weight' ? 3 : 2)
  return value.toLocaleString('en-IN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}
export function selectColumns(report: Report, indices: number[]) {
  const columns = indices.map((i) => report.columns[i])
  const rows = report.rows.map((row) => ({
    ...row,
    tones: row.tones && indices.map((i) => row.tones?.[i]),
    cells: indices.map((i) => row.cells[i] ?? ''),
  }))
  return { ...report, columns, rows }
}
export function widths(columns: Column[]) {
  const total = columns.reduce((sum, column) => sum + column.width, 0)
  return columns.map((column) => column.width / total)
}

export function filterText<T>(api: GridApi<T> | null, query: string, extra = '') {
  const filters = Object.entries(api?.getFilterModel() ?? {}).map(([key, model]) => {
    const label = api?.getColumn(key)?.getColDef().headerName ?? key
    const conditions = model.conditions ?? [model]
    return (
      label +
      ' ' +
      conditions
        .map((rule: { type: string; filter?: string; filterTo?: string }) =>
          [rule.type.replace(/([A-Z])/g, ' $1').toLowerCase(), rule.filter, rule.filterTo]
            .filter((value) => value != null)
            .join(' '),
        )
        .join(' ' + model.operator + ' ')
    )
  })
  return (
    [
      query.trim() && 'Search ' + query.trim(),
      extra,
      api && gridBridges.get(api)?.summary(),
      ...filters,
    ]
      .filter(Boolean)
      .join(' / ') || 'All records'
  )
}
