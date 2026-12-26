import type { GridApi, IRowNode } from 'ag-grid-community'
import type { Field, Range } from '../types'
import { clipboardText } from './engine'
import { toast } from 'sonner'

export function tableSlice<T>(
  api: GridApi<T>,
  fields: Field[],
  range?: Range,
  selected = false,
) {
  let columns = api
    .getAllDisplayedColumns()
    .map((c) => fields.find((f) => f.id === c.getColId()))
    .filter((f): f is Field => !!f)
  const nodes: IRowNode<T>[] = []
  if (range) {
    const a = columns.findIndex((c) => c.id === range.start.column),
      b = columns.findIndex((c) => c.id === range.end.column)
    columns = a < 0 || b < 0 ? [] : columns.slice(Math.min(a, b), Math.max(a, b) + 1)
    for (
      let i = Math.min(range.start.row, range.end.row);
      i <= Math.max(range.start.row, range.end.row);
      i++
    ) {
      const node = api.getDisplayedRowAtIndex(i)
      if (node) nodes.push(node)
    }
  } else
    api.forEachNodeAfterFilterAndSort((node) => {
      if (!selected || node.isSelected()) nodes.push(node)
    })
  return { columns, nodes }
}
export function values<T>(api: GridApi<T>, slice: ReturnType<typeof tableSlice<T>>) {
  return slice.nodes.map((rowNode) =>
    slice.columns.map(
      ({ id }) => api.getCellValue({ rowNode, colKey: id, useFormatter: true }) ?? '',
    ),
  )
}
export async function copyCells<T>(
  api: GridApi<T>,
  slice: ReturnType<typeof tableSlice<T>>,
) {
  try {
    await navigator.clipboard.writeText(clipboardText(values(api, slice)))
    toast.success('Copied ' + slice.nodes.length * slice.columns.length + ' cells.')
  } catch {
    toast.error('Clipboard unavailable. Allow clipboard access and try again.')
  }
}
