import { Store } from 'lucide-react'
import type { Master } from '../../../types'
import { schema } from '../types'
import { fields, columns } from '../constants/options'
export const branches: Master = {
  resource: 'branches',
  title: 'Branch master',
  singular: 'branch',
  icon: Store,
  hint: 'Manage issuing locations and their company assignments.',
  schema,
  fields,
  columns,
  area: 'setup',
}
