import type { Field, Column } from '../../../types'
export const fields: Field[] = [
  { name: 'itemId', label: 'Item', kind: 'items', fixed: true },
  { name: 'periodId', label: 'Period', kind: 'periods', fixed: true },
  {
    name: 'fromRange',
    label: 'From amount',
    kind: 'decimal',
    numericControl: 'currency',
    digits: 2,
    initial: '0',
  },
  {
    name: 'toRange',
    label: 'Upper amount',
    kind: 'decimal',
    digits: 2,
    numericControl: 'currency',
    optional: true,
    hint: 'Excluded. Leave blank for no ceiling.',
  },
  {
    name: 'advancePercentage',
    label: 'Advance (%)',
    kind: 'decimal',
    digits: 4,
    numericControl: 'percentage',
    max: 100,
  },
  { name: 'effectiveFrom', label: 'Effective from', kind: 'date' },
  { name: 'effectiveTo', label: 'Effective until', kind: 'date', optional: true },
]
export const columns: Column[] = [
  { name: 'itemName', label: 'Item' },
  { name: 'periodName', label: 'Period' },
  { name: 'advancePercentage', label: 'Advance (%)', format: 'percent' },
  { name: 'fromRange', label: 'From (incl.)', format: 'money' },
  { name: 'toRange', label: 'Upper (excl.)', format: 'money' },
  { name: 'effectiveFrom', label: 'From date', format: 'date' },
  { name: 'effectiveTo', label: 'Until (excl.)', format: 'date' },
]
