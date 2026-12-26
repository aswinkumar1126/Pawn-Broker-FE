import type { Field, Column } from '../../../types'
export const fields: Field[] = [
  {
    name: 'itemName',
    label: 'Item name',
    kind: 'text',
    hint: 'Use a distinct name, such as Gold chain.',
  },
  {
    name: 'unit',
    label: 'Unit',
    kind: 'unit',
    fixed: true,
    initial: 'GRAM',
    hint: 'The unit cannot change after saving.',
  },
  {
    name: 'dispOrder',
    label: 'Display order',
    kind: 'decimal',
    max: 100000,
    initial: '0',
    hint: 'Lower numbers appear first.',
  },
]
export const columns: Column[] = [
  { name: 'itemName', label: 'Item name' },
  { name: 'unit', label: 'Unit', format: 'unit' },
  { name: 'dispOrder', label: 'Display order', format: 'number' },
]
