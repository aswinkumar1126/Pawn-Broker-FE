import { z } from 'zod'
import { names, metrics, spans, periods } from '../constants/options'

export type Widget = (typeof names)[number]
export type Metric = (typeof metrics)[number]
const unique = (values: string[]) => new Set(values).size === values.length
export const widgetList = z.array(z.enum(names)).min(1).refine(unique)
const size = z.object({
  span: z.number().refine((v) => spans.some((n) => v === n)),
  height: z.number().min(0).max(620),
})
const goal = z.number().positive().max(999999999999)
export const layoutSchema = z.object({
  name: z.string().trim().min(1).max(42),
  items: widgetList,
  sizes: z.partialRecord(z.enum(names), size),
  metrics: z.array(z.enum(metrics)).min(1).refine(unique),
  labels: z.partialRecord(z.enum(metrics), z.string().max(32)),
  months: z.number().refine((v) => periods.some((n) => v === n)),
  compare: z.boolean(),
  chart: z.enum(['Area', 'Bars']),
  goals: z.record(z.string(), z.object({ disbursed: goal, collected: goal })),
})
export const librarySchema = z
  .object({ active: z.string(), layouts: z.array(layoutSchema).min(1) })
  .refine(
    (v) =>
      unique(v.layouts.map((l) => l.name.toLowerCase())) &&
      v.layouts.some((l) => l.name === v.active),
  )
export type Library = z.infer<typeof librarySchema>
export type Layout = z.infer<typeof layoutSchema>
export type Size = z.infer<typeof size>
export type Flow = { month: string; disbursed: number; collected: number }
export type ReportView =
  { kind: 'loans'; metric: Metric } | { kind: 'flow'; branch: number; month?: string }
