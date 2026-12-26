import { Gem } from 'lucide-react'
import { z } from 'zod'
import type { Master } from '../../../types'
import { baseRow } from '../../../content/model'
import { fields, columns } from '../constants/options'

export const items: Master = {
  resource: 'items',
  icon: Gem,
  title: 'Item master',
  singular: 'item',
  hint: 'Define accepted collateral and choose how each item is measured.',
  schema: baseRow.extend({
    itemName: z.string(),
    unit: z.enum(['GRAM', 'PCS']),
    dispOrder: z.number(),
  }),
  fields,
  columns,
}
