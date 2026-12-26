import type { Field, Column } from '../../../types'
export const fields: Field[] = [
  { name: 'companyId', kind: 'companies', label: 'Company', fixed: true },
  {
    name: 'code',
    label: 'Branch code',
    kind: 'code',
    hint: 'Unique within this company. Use letters, numbers, hyphens or underscores.',
  },
  { name: 'name', label: 'Branch name', kind: 'text' },
]
export const columns: Column[] = [
  { name: 'name', label: 'Branch name' },
  { name: 'code', label: 'Code' },
  { name: 'companyName', label: 'Company' },
]
