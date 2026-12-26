import type { Column, MasterRow } from '../types'
import type { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
export function cell(
  column: Column,
  row: MasterRow,
  display: ReturnType<typeof useDisplay>,
) {
  const value = row[column.name]
  if (value == null) return 'Open-ended'
  switch (column.format) {
    case 'money':
      return display.money(Number(value))
    case 'date':
      return String(value).split('-').reverse().join('-')
    case 'percent':
      return value + '%'
    case 'unit':
      return value === 'GRAM' ? 'gm' : 'pcs'
    default:
      return String(value)
  }
}
