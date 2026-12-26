import type { LucideIcon } from 'lucide-react'
import type { z } from 'zod'
export type Resource = 'companies' | 'branches' | 'items' | 'periods' | 'ranges'
export type Lookup = 'items' | 'periods'
export type MasterRow = {
  id: string
  active: boolean
  createdTime?: string
  updatedTime?: string
  createdByUserId?: string
  userId?: string
  [key: string]: string | number | boolean | null | undefined
}
export type Draft = Record<string, string>
export type Field = {
  name: string
  label: string
  kind: 'code' | 'companies' | 'text' | 'decimal' | 'date' | 'unit' | Lookup
  hint?: string
  optional?: boolean
  fixed?: boolean
  initial?: string
  max?: number
  numericControl?: 'currency' | 'interest' | 'percentage'
  digits?: number
  min?: number
}
export type Column = {
  name: string
  label: string
  format?: 'date' | 'money' | 'unit' | 'percent' | 'number'
}
export type Master = {
  area?: 'setup' | 'lending'
  resource: Resource
  title: string
  singular: string
  hint: string
  icon: LucideIcon
  fields: Field[]
  columns: Column[]
  schema: z.ZodType<MasterRow>
  validate?: (values: Draft) => Draft
}
export type Filters = {
  q?: string
  active?: boolean
  parentId?: string
  offset: number
  limit: number
}
