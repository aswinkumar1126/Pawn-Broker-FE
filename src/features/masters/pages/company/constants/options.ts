import type { Field, Column } from '../../../types'
export const fields: Field[] = [
  {
    name: 'code',
    label: 'Company code',
    kind: 'code',
    hint: 'Unique across companies. Use letters, numbers, hyphens or underscores.',
  },
  { name: 'name', label: 'Company name', kind: 'text' },
]
export const columns: Column[] = [
  { name: 'name', label: 'Company name' },
  { name: 'code', label: 'Code' },
]
