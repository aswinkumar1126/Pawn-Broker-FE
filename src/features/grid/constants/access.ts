import { operator } from '@/app/demo'

// The demo operator has full access. Replace these presentation grants with the authenticated profile.
const managerColumns = new Set(['customer.phone', 'amount', 'grid-note', 'grid-review'])
export function canShowColumn(id: string, role = operator.role) {
  return !managerColumns.has(id) || role === 'Branch manager' || role === 'Administrator'
}
