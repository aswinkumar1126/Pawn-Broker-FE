import type { Field, Column } from '../../../types'
export const fields: Field[] = [
  { name: 'periodName', label: 'Period name', kind: 'text' },
  {
    name: 'days',
    label: 'Loan days',
    kind: 'decimal',
    min: 1,
    max: 3650,
    hint: 'Enter 1 to 3,650 days.',
  },
  {
    name: 'annualInterestRate',
    label: 'Annual interest rate (%)',
    kind: 'decimal',
    digits: 4,
    numericControl: 'interest',
    max: 100,
    hint: 'Enter the annual percentage, up to four decimal places.',
  },
]
export const columns: Column[] = [
  { name: 'periodName', label: 'Period name' },
  { name: 'days', label: 'Loan days', format: 'number' },
  { name: 'annualInterestRate', label: 'Annual interest (%)', format: 'percent' },
]
