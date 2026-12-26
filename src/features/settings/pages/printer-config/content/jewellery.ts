import { weightUnit } from '@/lib/weight'
import type { TableColumn } from '../types'

export const jewelleryColumns: TableColumn[] = [
  { key: 'item', heading: 'Item', width: 40, align: 'left' },
  { key: 'quantity', heading: 'Qty', width: 14, align: 'center', sum: true },
  { key: 'purity', heading: 'Purity', width: 19, align: 'center' },
  {
    key: 'weight',
    heading: 'Net (' + weightUnit + ')',
    width: 27,
    align: 'right',
    sum: true,
    decimals: 3,
  },
]
