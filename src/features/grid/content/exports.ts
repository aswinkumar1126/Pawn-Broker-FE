import type { GridApi } from 'ag-grid-community'
import type { ExportChoice, Source } from '@/features/report-export/types'
import type { Field, Design, Range } from '../types'
import { tableSlice, values } from './selection'
import { matchesRule } from './engine'
import { noteId } from '../constants/options'

export const gridExports = new WeakMap<object, () => ExportChoice[]>()

export function exportChoices<T>(
  api: GridApi<T>,
  fields: Field[],
  title: string,
  design: Design,
  read: (row: T) => (id: string) => unknown,
  range?: Range,
): ExportChoice[] {
  const page = api.paginationGetCurrentPage()
  const size = api.paginationGetPageSize()
  function load(id: string): Source {
    const slice = tableSlice(
      api,
      fields,
      id === 'range' ? range : undefined,
      id === 'selected',
    )
    if (id === 'page') slice.nodes = slice.nodes.slice(page * size, (page + 1) * size)
    const rows = values(api, slice)
    return {
      title,
      filename:
        title.toLowerCase().replaceAll(' ', '-') +
        '-grid' +
        (id === 'grid' ? '' : '-' + id),
      columns: slice.columns.map((f) => {
        const formula = design.formulas.find((item) => item.id === f.id)
        const width = api.getColumn(f.id)?.getActualWidth() ?? 140
        return {
          label: f.label,
          width: Math.max(12, width / 9),
          format: f.numeric
            ? f.id === 'amount' || f.id === 'weight'
              ? f.id
              : 'number'
            : undefined,
          digits: formula?.digits,
          sensitive:
            f.id === noteId
              ? 'note'
              : f.id === 'customer.phone'
                ? 'phone'
                : ['customer', 'customer.label', 'loan.customer.label'].includes(f.id)
                  ? 'name'
                  : undefined,
        }
      }),
      rows: rows.map((cells, i) => {
        const rowNode = slice.nodes[i]
        const get = rowNode.data && read(rowNode.data)
        return {
          kind: 'data',
          tones:
            get && design.highlights.length
              ? slice.columns.map(
                  ({ id }) =>
                    design.highlights.find(
                      (h) =>
                        (h.target === '*' || h.target === id) && matchesRule(h.when, get),
                    )?.tone,
                )
              : undefined,
          cells: cells.map((value, j) => {
            const field = slice.columns[j]
            if (!field.numeric || String(value).includes('•')) return value
            const raw = api.getCellValue({ rowNode, colKey: field.id })
            return typeof raw === 'number' ? raw : value
          }),
        }
      }),
    }
  }
  const choices = [['grid', 'Filtered rows · visible columns']]
  if (api.paginationGetTotalPages() > 1)
    choices.push(['page', 'Current page · ' + (page + 1)])
  if (tableSlice(api, fields, undefined, true).nodes.length)
    choices.push(['selected', 'Checked rows'])
  if (range && tableSlice(api, fields, range).columns.length)
    choices.push(['range', 'Selected cells'])
  return choices.map(([id, label]) => ({ id, label, load: () => load(id) }))
}
