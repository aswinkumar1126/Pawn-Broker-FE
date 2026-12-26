import { Building2 } from 'lucide-react'
import type { Master } from '../../../types'
import { schema } from '../types'
import { fields, columns } from '../constants/options'
export const companies: Master = {
  resource: 'companies',
  title: 'Company master',
  singular: 'company',
  icon: Building2,
  hint: 'Manage the companies that own customer records and branches.',
  schema,
  fields,
  columns,
  area: 'setup',
}
