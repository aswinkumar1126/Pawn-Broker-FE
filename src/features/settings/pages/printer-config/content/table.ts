import Decimal from 'decimal.js'
import type { PrintRow } from '@/app/demo'
import type { Fields, Layer, TableColumn } from '../types'
import { passes } from './conditions'
import { jewelleryColumns } from './jewellery'

export function tableHeight(layer: Layer, count: number) {
  return (layer.rowHeight ?? 6) * (count + 1 + Number(layer.totals !== false))
}
export function sourceRows(fields: Fields, source = 'Jewellery'): PrintRow[] {
  if (source === 'Jewellery') return fields.jewelleryRows
  return Object.hasOwn(fields.tables, source) ? fields.tables[source] : []
}
export function keysFor(rows: PrintRow[]) {
  return [...new Set(rows.flatMap((row) => Object.keys(row)))].filter(
    (key) => key.trim() && key.length <= 100,
  )
}
export function columnsFor(fields: Fields, source = 'Jewellery'): TableColumn[] {
  if (source === 'Jewellery') return jewelleryColumns
  const rows = sourceRows(fields, source)
  return keysFor(rows)
    .slice(0, 32)
    .map((key) => {
      const numeric = typeof rows.find((r) => r[key] != null)?.[key] === 'number'
      return {
        key,
        heading: key[0].toUpperCase() + key.slice(1),
        width: 25,
        align: numeric ? 'right' : 'left',
        sum: numeric,
      }
    })
}
export function tableData(layer: Layer, fields: Fields) {
  const columns = (layer.columns ?? jewelleryColumns).filter((column) =>
    passes(column.rule, fields),
  )
  const data = sourceRows(fields, layer.source)
  const width = columns.reduce((sum, column) => sum + column.width, 0)
  return {
    data,
    columns: columns.map((column) => ({
      ...column,
      mm: (layer.w * column.width) / width,
    })),
  }
}

function valueOf(row: PrintRow, key: string) {
  return Object.hasOwn(row, key) ? String(row[key] ?? '') : ''
}
function isNumber(value: string) {
  return /^[-+]?\d+(\.\d+)?$/.test(value.trim())
}
function formatted(value: string, decimals?: number) {
  return decimals !== undefined && isNumber(value)
    ? new Decimal(value.trim()).toFixed(decimals)
    : value
}

export function tableRows(
  { columns, data }: ReturnType<typeof tableData>,
  totals = true,
  range?: Layer['range'],
) {
  if (!columns.length || !data.length) return []
  const rows = [
    columns.map((c) => c.heading),
    ...data
      .slice(range?.start, range?.end)
      .map((row) => columns.map((c) => formatted(valueOf(row, c.key), c.decimals))),
  ]
  if (totals) {
    const label = columns.findIndex((c) => !c.sum)
    rows.push(
      columns.map((column, index) => {
        if (!column.sum) return index === label ? 'Total' : ''
        let sum = new Decimal(0)
        for (const row of data) {
          const value = valueOf(row, column.key).trim()
          if (!value) continue
          if (!isNumber(value)) return ''
          sum = sum.plus(value)
        }
        return formatted(sum.toFixed(), column.decimals)
      }),
    )
  }
  return rows
}
