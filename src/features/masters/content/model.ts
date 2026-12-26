import { z } from 'zod'
import type { Master, MasterRow, Draft } from '../types'

export const baseRow = z.object({
  id: z.string().min(1),
  active: z.boolean(),
  createdTime: z.string().optional(),
  updatedTime: z.string().optional(),
  createdByUserId: z.string().optional(),
  userId: z.string().optional(),
})

export function initialDraft(master: Master, row?: MasterRow) {
  const values: Draft = {}
  for (const field of master.fields)
    values[field.name] = String(row?.[field.name] ?? field.initial ?? '')
  return values
}

export function prepare(master: Master, draft: Draft) {
  const errors: Draft = {}
  const data: Record<string, number | string | null> = {}
  for (const field of master.fields) {
    const { name, label, kind, min = 0, max = 999999999999.99, digits = 0 } = field
    const raw = draft[name]?.trim() ?? ''
    if (!raw) {
      if (!field.optional) errors[name] = 'Enter ' + label.toLowerCase() + '.'
      data[name] = null
    } else if (kind === 'code') {
      if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/.test(raw))
        errors[name] =
          'Start with a letter or number and use up to 40 letters, numbers, hyphens or underscores.'
      data[name] = raw.toUpperCase()
    } else if (kind === 'decimal') {
      const n = Number(raw)
      if (
        !/^\d+(\.\d+)?$/.test(raw) ||
        n < min ||
        n > max ||
        (raw.split('.')[1]?.length ?? 0) > digits
      )
        errors[name] =
          'Use ' +
          min +
          ' to ' +
          max +
          (digits ? ' with up to ' + digits + ' decimal places.' : ' in whole numbers.')
      data[name] = n
    } else {
      if (kind === 'text' && raw.length > 160)
        errors[name] = 'Use at most 160 characters.'
      data[name] = raw
    }
  }
  return { errors: { ...master.validate?.(draft), ...errors }, data }
}
export function labelFor(master: Master, row: MasterRow) {
  return master.resource === 'ranges'
    ? row.itemName + ' · ' + row.periodName
    : String(row[master.columns[0].name])
}
