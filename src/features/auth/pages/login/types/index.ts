import type { Catalog } from '@/features/masters/api/catalog'
export type Area = 'setup' | 'lending'
export type Session = {
  user: string
  key: number
  client: Catalog
  readOnly: Partial<Record<Area, boolean>>
}
