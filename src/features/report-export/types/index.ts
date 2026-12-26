import type { Options, Summary } from '../constants/options'
export type Value = string | number
export type Column = {
  label: string
  width: number
  format?: 'amount' | 'weight' | 'number'
  digits?: number
  summary?: Summary
  sensitive?: 'name' | 'phone' | 'note'
}
export type ReportRow = {
  kind: 'data' | 'section' | 'subtotal' | 'grand'
  cells: Value[]
  tones?: (string | undefined)[]
}
export type Source = {
  scope?: string
  author?: string
  title: string
  filename: string
  columns: Column[]
  rows: ReportRow[]
  grouped?: ReportRow[]
  sample?: boolean
  filters?: string
}
export type ExportChoice = { id: string; label: string; load: () => Source }
export type Report = Source & {
  orientation: 'landscape' | 'portrait'
  options?: Options
  meta: string
  preparedBy: string
  printedAt: string
  ink: string
  accent: string
  tint: string
}
