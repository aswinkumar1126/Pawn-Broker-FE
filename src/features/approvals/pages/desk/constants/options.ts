import { operator } from '@/app/demo'
import type { Person, Policy } from '../types'
export const people: Record<Person, { name: string; role: string }> = {
  maker: { name: operator.name, role: 'Maker' },
  checker: { name: 'Meena Iyer', role: 'Branch checker' },
  senior: { name: 'Vikram Shah', role: 'Senior checker' },
  head: { name: 'Leela Das', role: 'Regional head' },
}
export const reviewers: Person[] = ['checker', 'senior', 'head']
export const defaults: Policy = { levels: 3, second: 100000, third: 500000, hours: 24 }
export const hour = 3600000
export const filters = [
  'Pending',
  'For me',
  'Overdue',
  'Returned',
  'Approved',
  'Rejected',
  'All',
] as const
