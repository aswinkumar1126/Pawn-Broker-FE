import { z } from 'zod'
import type { GridBridge, Group, ViewState } from '../types'
import { operators, operations, tones } from '../constants/options'

// Allow the register's report toolbar to capture the same grid without saving any row data.
export const gridBridges = new WeakMap<object, GridBridge>()
const rule = z.object({ field: z.string(), op: z.enum(operators), value: z.string() })
const group: z.ZodType<Group> = z.lazy(() =>
  z.object({ join: z.enum(['AND', 'OR']), items: z.array(z.union([rule, group])) }),
)
const schema = z.object({
  design: z.object({
    filter: group,
    highlights: z.array(
      z.object({ when: rule, target: z.string(), tone: z.enum(tones) }),
    ),
    formulas: z.array(
      z.object({
        id: z.string().regex(/^calc-[\w-]+$/),
        label: z.string().min(1).max(40),
        left: z.string(),
        operation: z.enum(operations),
        right: z.string(),
        constant: z.string(),
        digits: z.number().int().min(0).max(6),
      }),
    ),
  }),
  columns: z.array(
    z.object({
      colId: z.string(),
      width: z.number().positive().nullable().optional(),
      flex: z.number().nullable().optional(),
      pinned: z.enum(['left', 'right']).nullable().optional(),
      hide: z.boolean().nullable().optional(),
      sort: z.enum(['asc', 'desc']).nullable().optional(),
      sortIndex: z.number().nullable().optional(),
    }),
  ),
  filters: z.record(z.string(), z.object({ filterType: z.string() }).passthrough()),
})
export function parseView(input: unknown): ViewState | undefined {
  const result = schema.safeParse(input)
  return result.success ? result.data : undefined
}
