import { companyDetails } from '@/app/company'
import { summarize } from './summary'
import type { Report, ReportRow, Value } from '../types'
import { fontSizes, initialOptions } from '../constants/options'
import { display, widths } from './model'

export type Line = {
  kind: ReportRow['kind'] | 'brand' | 'title' | 'meta' | 'header' | 'footer' | 'summary'
  cells: Value[]
  top: number
  height: number
  color: string
  fill: string
  fills?: (string | undefined)[]
  size: number
  bold: boolean
  merged: boolean
  border: boolean
}

export function layout(report: Report) {
  const { columns, rows, orientation, accent, ink, tint } = report
  const opts = report.options ?? initialOptions
  const [width, height] = orientation === 'landscape' ? [842, 595] : [595, 842]
  const margin = 26
  const size = fontSizes[opts.fontSize]
  const rowHeight = size + 8
  const dark = '#162336'
  const muted = '#475569'
  const stripe = '#f3f6f9'
  const pages: Line[][] = []
  const sizes = widths(columns).map((share) => share * (width - margin * 2))
  const summary = opts.showSummary ? summarize(report) : ''
  let start = 0
  while (start < rows.length) {
    const lines: Line[] = []
    let top = margin
    function add(
      kind: Line['kind'],
      cells: Value[],
      height: number,
      font: number,
      color: string,
      fill: string,
      bold: boolean,
      merged = true,
    ) {
      lines.push({
        kind,
        cells,
        top,
        height,
        color,
        fill,
        bold,
        merged,
        size: font,
        border: opts.borders && !merged,
      })
      top += height
    }
    add('brand', [companyDetails.name], 18, 12, accent, '#ffffff', true)
    add('title', [report.title], 28, 18, dark, '#ffffff', opts.boldHeadings)
    add('meta', [report.meta], 18, 9, muted, '#ffffff', false)
    if (opts.showFilters && report.filters)
      add('meta', ['Filters   /   ' + report.filters], 17, 9, muted, '#ffffff', false)

    if (summary && !start) {
      add('summary', [summary], 24, 10, accent, tint, true)
    }
    if (!start || opts.repeatHeader)
      add(
        'header',
        columns.map((col) => col.label),
        rowHeight + 3,
        size,
        ink,
        accent,
        opts.boldHeadings,
        false,
      )
    const capacity = Math.floor((height - 46 - top) / rowHeight)
    let end = Math.min(rows.length, start + capacity)
    // Keep headings and totals beside their records.
    while (
      end > start + 1 &&
      (rows[end - 1].kind === 'section' ||
        rows[end]?.kind === 'subtotal' ||
        rows[end]?.kind === 'grand')
    )
      end--
    const tones: Record<string, string> = {
      Brand: tint,
      Positive: '#d5f5e5',
      Negative: '#ffe0e3',
      Attention: '#ffedbd',
    }
    for (let i = start; i < end; i++) {
      const { kind, cells } = rows[i]
      const total = kind === 'grand'
      const fill = total
        ? accent
        : kind !== 'data'
          ? tint
          : opts.striped && i % 2
            ? stripe
            : '#ffffff'
      add(
        kind,
        cells,
        rowHeight,
        size,
        total ? ink : kind === 'section' ? accent : dark,
        fill,
        kind !== 'data',
        kind === 'section',
      )
      if (opts.colors && opts.highlights && rows[i].tones)
        lines[lines.length - 1].fills = rows[i].tones?.map((tone) =>
          tone ? tones[tone] : undefined,
        )
    }
    pages.push(lines)
    start = end
  }
  pages.forEach((page, i) => {
    const footer = [
      opts.printUser ? report.preparedBy : '',
      opts.pageNumbers ? 'Page ' + (i + 1) + ' of ' + pages.length : '',
      opts.printDateTime ? report.printedAt : '',
    ]
    const last = page[page.length - 1]
    if (footer.some(Boolean))
      page.push({
        kind: 'footer',
        cells: footer,
        top: opts.footerAfterTable ? last.top + last.height + 4 : height - 36,
        height: 16,
        size: 9,
        fill: '#ffffff',
        color: muted,
        bold: false,
        merged: true,
        border: false,
      })
  })
  return { pages, width, height, margin, sizes }
}

export function lineText(report: Report, line: Line, index: number) {
  return display(line.cells[index], report.columns[index])
}
