import { SlidersHorizontal } from 'lucide-react'
import { z } from 'zod'
import type { Master } from '../../../types'
import { baseRow } from '../../../content/model'
import { fields, columns } from '../constants/options'

export const ranges: Master = {
  resource: 'ranges',
  icon: SlidersHorizontal,
  title: 'Appraisal ranges',
  singular: 'range',
  hint: 'Set the advance percentage for each collateral line by item, period and appraised value.',
  schema: baseRow.extend({
    itemId: z.string(),
    periodId: z.string(),
    itemName: z.string(),
    periodName: z.string(),
    fromRange: z.number(),
    toRange: z.number().nullable(),
    advancePercentage: z.number(),
    effectiveFrom: z.string(),
    effectiveTo: z.string().nullable(),
  }),
  fields,
  columns,
  validate(values) {
    const errors: Record<string, string> = {}
    if (values.toRange && Number(values.toRange) <= Number(values.fromRange))
      errors.toRange = 'Upper amount must exceed the starting amount.'
    if (values.effectiveTo && values.effectiveTo <= values.effectiveFrom)
      errors.effectiveTo = 'The end date must follow the start date.'
    return errors
  },
}
