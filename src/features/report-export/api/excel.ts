import { companyDetails } from '@/app/company'
import writeXlsxFile, { type Row, type CellObject } from 'write-excel-file/browser'
import type { Report } from '../types'
import { layout } from '../content/layout'

export function excel(report: Report) {
  const { pages } = layout(report)
  const rows: Row[] = []
  for (const page of pages) {
    for (const line of page) {
      if (line.kind === 'footer') {
        const count = report.columns.length
        const side = Math.floor(count / 3)
        const spans = side ? [side, count - 2 * side, side] : [count, count, count]
        const footer: Row = []
        const alignments = ['left', 'center', 'right'] as const
        line.cells.forEach((value, i) => {
          const group: Row = [
            {
              value: String(value),
              align: alignments[i],
              columnSpan: spans[i],
              fontSize: line.size,
              textColor: line.color,
              height: line.height,
            },
            ...Array(spans[i] - 1).fill(null),
          ]
          if (side) footer.push(...group)
          else if (value) rows.push(group)
        })
        if (side) rows.push(footer)
        continue
      }
      const row: Row = []
      for (const [i, column] of report.columns.entries()) {
        if (line.merged && i) {
          row.push(null)
          continue
        }
        const value = line.cells[i]
        const style: Omit<CellObject, 'type' | 'value'> = {
          columnSpan: line.merged ? report.columns.length : undefined,
          fontSize: line.size,
          fontWeight: line.bold ? 'bold' : undefined,
          align: !line.merged && column.format ? 'right' : 'left',
          alignVertical: 'center',
          textColor: line.color,
          backgroundColor: line.fills?.[i] ?? line.fill,
          height: line.height,
          borderColor: line.border ? '#B9C4D0' : undefined,
          borderStyle: line.border ? 'thin' : undefined,
          wrap: line.merged,
        }
        row.push(
          typeof value === 'number'
            ? {
                ...style,
                value,
                format:
                  column.digits != null
                    ? '#,##0' + (column.digits ? '.' + '0'.repeat(column.digits) : '')
                    : column.format === 'weight'
                      ? '0.000'
                      : '#,##0.00',
              }
            : { ...style, value },
        )
      }
      rows.push(row)
    }
  }
  const header = pages[0].findIndex((line) => line.kind === 'header')
  return writeXlsxFile(rows, {
    sheet:
      companyDetails.name
        .replace(/[\\/?*:[\]]/g, ' ')
        .slice(0, 31)
        .trim()
        .replace(/^'+|'+$/g, '') || 'Report',
    stickyRowsCount: header + 1,
    showGridLines: false,
    orientation: report.orientation === 'landscape' ? 'landscape' : undefined,
    columns: report.columns.map((column) => ({
      width: Math.max(column.width * 1.15, Math.ceil(105 / report.columns.length)),
    })),
  }).toBlob()
}
