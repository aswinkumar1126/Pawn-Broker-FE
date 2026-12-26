export const summaries = ['Sum', 'Average', 'Minimum', 'Maximum', 'None'] as const
export type Summary = (typeof summaries)[number]
export const defaults = {
  showFilters: false,
  showSummary: true,
  printDateTime: true,
  printUser: true,
  pageNumbers: true,
  footerAfterTable: true,
  colors: true,
  highlights: true,
  borders: false,
  striped: true,
  boldHeadings: true,
  repeatHeader: true,
}
export const labels: Record<keyof typeof defaults, string> = {
  showFilters: 'Filters under title',
  showSummary: 'Totals summary',
  printDateTime: 'Date and time',
  printUser: 'Prepared by',
  pageNumbers: 'Page numbers',
  footerAfterTable: 'Footer below table',
  colors: 'Theme colors',
  highlights: 'Grid highlights',
  borders: 'Cell borders',
  striped: 'Striped rows',
  boldHeadings: 'Bold headings',
  repeatHeader: 'Repeat header',
}
export const fontSizes = { small: 9, medium: 11, large: 12 }
export type Options = typeof defaults & { fontSize: keyof typeof fontSizes }
export const initialOptions: Options = { ...defaults, fontSize: 'medium' }
