import { layout, lineText } from '../content/layout'
import type { Report, Value } from '../types'

export function download(blob: Blob, name: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}

export function csv(report: Report) {
  function escape(value: Value) {
    const text =
      typeof value === 'string' && /^[\s]*[=+@-]/.test(value)
        ? "'" + value
        : String(value)
    return '"' + text.replaceAll('"', '""') + '"'
  }
  const rows = layout(report).pages.flatMap((page) =>
    page.map((line) => {
      if (line.kind === 'footer') {
        const fields = report.columns.map(() => '')
        if (fields.length < 3) fields[0] = line.cells.filter(Boolean).join(' / ')
        else {
          fields[0] = String(line.cells[0])
          fields[Math.floor(fields.length / 2)] = String(line.cells[1])
          fields[fields.length - 1] = String(line.cells[2])
        }
        return fields
      }
      return report.columns.map((_, i) =>
        line.merged && i ? '' : lineText(report, line, i),
      )
    }),
  )
  return new Blob(['\uFEFF', rows.map((row) => row.map(escape).join(',')).join('\r\n')], {
    type: 'text/csv;charset=utf-8',
  })
}
