import type { Source, ReportRow } from '../types'
import type { DisplaySettings } from '@/features/settings/pages/appearance/constants/display'
import { makeDisplay } from '@/features/settings/pages/appearance/content/display'

export function protectReport(source: Source, settings: DisplaySettings): Source {
  if (!settings.privacy) return source
  const format = makeDisplay(settings)
  function mask(row: ReportRow): ReportRow {
    return {
      kind: row.kind,
      cells: row.cells.map((value, i) => {
        if (value === '') return value
        const column = source.columns[i]
        if (column.sensitive === 'name') return format.customer(String(value))
        if (column.sensitive === 'phone') return format.phone(String(value))
        if (
          column.sensitive === 'note' ||
          (column.format === 'amount' && settings.amounts) ||
          (column.format === 'weight' && settings.weights) ||
          (column.format === 'number' && (settings.amounts || settings.weights))
        )
          return '••••••'
        return value
      }),
    }
  }
  return {
    ...source,
    filters: 'Hidden in privacy mode',
    rows: source.rows.map(mask),
    grouped: source.grouped?.map(mask),
  }
}
