import { displayDefaults } from '@/features/settings/pages/appearance/constants/display'
import { protectReport } from '../content/privacy'
import { summarize } from '../content/summary'
import { layout } from '../content/layout'
import { initialOptions } from '../constants/options'
import { expect, test } from 'vitest'
import { PDFDocument } from 'pdf-lib'
import { pdf } from './pdf'
import { csv } from './download'
import { data, selectColumns } from '../content/model'
import type { Report } from '../types'

const sample: Report = {
  title: 'Loan register',
  filename: 'loans',
  orientation: 'landscape',
  columns: [
    { label: 'Customer', width: 20 },
    { label: 'Amount (INR)', format: 'amount', width: 15 },
  ],
  rows: Array.from({ length: 55 }, (_, i) => data('Customer ' + i, i)),
  ink: '#ffffff',
  accent: '#135349',
  tint: '#e0eeee',
  meta: 'Demo',
  preparedBy: 'Prepared by Arun',
  printedAt: '10 AM IST',
}

test('landscape PDF continues records across A4 pages', async () => {
  const file = await pdf(sample)
  const doc = await PDFDocument.load(await file.arrayBuffer())
  expect(doc.getPageCount()).toBe(3)
  for (const page of doc.getPages())
    expect(page.getWidth()).toBeGreaterThan(page.getHeight())
})
test('CSV escapes formulas, quotes and delimiters and excludes hidden fields', async () => {
  const report = selectColumns(
    { ...sample, rows: [data('=4+1', 100), data('One, "two"', 5)] },
    [0],
  )
  const content = await csv(report).text()
  expect(content).toContain('"Loan register"')
  expect(content).not.toContain('Amount')
  expect(content).toContain(`"Customer"\r\n"'=4+1"\r\n"One, ""two"""`)
})

test('footer follows the last row at every font size and keeps its three positions', () => {
  for (const [fontSize, size] of [
    ['small', 9],
    ['medium', 11],
    ['large', 12],
  ] as const) {
    const options = { ...initialOptions, fontSize }
    const { pages } = layout({ ...sample, options })
    pages.forEach((page, i) => {
      const last = page.at(-2)!
      const footer = page.at(-1)!
      expect(last.size).toBe(size)
      expect(footer.top).toBe(last.top + last.height + 4)
      expect(footer.cells).toEqual([
        sample.preparedBy,
        'Page ' + (i + 1) + ' of ' + pages.length,
        sample.printedAt,
      ])
    })
  }
  const options = { ...initialOptions, footerAfterTable: false, printUser: false }
  const { pages, height } = layout({ ...sample, options })
  expect(pages[0].at(-1)?.top).toBe(height - 36)
  expect(pages[0].at(-1)?.cells[0]).toBe('')
})

test('summaries skip totals and empty values, while preserving zero', () => {
  const rows = [
    data('A', 0),
    data('B', 10),
    data('C', ''),
    { kind: 'grand' as const, cells: ['Total', 10] },
  ]
  for (const [summary, expected] of [
    ['Minimum', '0.00'],
    ['Maximum', '10.00'],
    ['Average', '5.00'],
    ['Sum', '10.00'],
    ['None', ''],
  ] as const) {
    const columns = [sample.columns[0], { ...sample.columns[1], summary }]
    const result = summarize({ ...sample, rows, columns })
    if (summary === 'None') expect(result).toBe('')
    else expect(result.endsWith(expected)).toBe(true)
  }
})
test('private grouped exports remove identifying filters, raw amounts and rule colors', async () => {
  const source = {
    ...sample,
    columns: [{ ...sample.columns[0], sensitive: 'name' as const }, sample.columns[1]],
    filters: 'Alice',
    rows: [{ ...data('Alice', 12345), tones: ['Negative'] }],
    grouped: [{ kind: 'grand' as const, cells: ['Total', 12345] }],
  }
  const safe = protectReport(source, { ...displayDefaults, privacy: true })
  expect(JSON.stringify(safe)).not.toMatch(/Alice|12345|Negative/)
  expect(summarize({ ...sample, ...safe })).toBe('')
  expect(await csv({ ...sample, ...safe }).text()).not.toContain('12,345')
})
