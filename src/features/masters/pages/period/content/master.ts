import { CalendarDays } from 'lucide-react'
import { z } from 'zod'
import type { Master } from '../../../types'
import { baseRow } from '../../../content/model'
import { fields, columns } from '../constants/options'

export const periods: Master = {
  resource: 'periods',
  icon: CalendarDays,
  title: 'Period master',
  singular: 'period',
  hint: 'Set the loan duration and annual interest for each lending period.',
  schema: baseRow.extend({
    periodName: z.string(),
    days: z.number(),
    annualInterestRate: z.number(),
  }),
  fields,
  columns,
}
