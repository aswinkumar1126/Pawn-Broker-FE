import type { ColumnState, FilterModel } from 'ag-grid-community'
import type { ReactNode } from 'react'
import type { operators, operations, tones, reviews } from '../constants/options'

export type Field = { id: string; label: string; numeric: boolean }
export type Rule = { field: string; op: (typeof operators)[number]; value: string }
export type Group = { join: 'AND' | 'OR'; items: (Group | Rule)[] }
export type Highlight = { when: Rule; target: string; tone: (typeof tones)[number] }
export type Formula = {
  id: string
  label: string
  left: string
  operation: (typeof operations)[number]
  right: string
  constant: string
  digits: number
}
export type Design = { filter: Group; highlights: Highlight[]; formulas: Formula[] }
export type Review = { note?: string; state?: (typeof reviews)[number] }
export type ViewState = { design: Design; columns: ColumnState[]; filters: FilterModel }
export type GridBridge = {
  capture: () => ViewState
  restore: (view: ViewState) => void
  clear: () => void
  summary: () => string
}
export type GridOptions<T> = {
  scope: string
  keyOf: (row: T) => string
  details?: (row: T) => ReactNode
  allowColumn?: (id: string) => boolean
  query?: string
  onSearch?: (value: string) => void
  register?: boolean
  reportContext?: { scope: string; author: string }
}
export type Point = { row: number; column: string }
export type Range = { start: Point; end: Point }
