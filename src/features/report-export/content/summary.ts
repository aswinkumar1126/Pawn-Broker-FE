import Decimal from 'decimal.js'
import { display } from './model'
import type { Report } from '../types'

export function summarize({ columns, rows }: Report) {
  return columns
    .flatMap((column, index) => {
      const method = column.summary ?? 'Sum'
      if (!column.format || method === 'None') return []
      let sum = new Decimal(0)
      let count = 0
      let min = Infinity
      let max = -Infinity
      for (const row of rows) {
        const value = row.cells[index]
        if (row.kind !== 'data' || typeof value !== 'number') continue
        count++
        sum = sum.plus(value)
        min = Math.min(min, value)
        max = Math.max(max, value)
      }
      if (!count) return []
      const result = {
        Sum: sum.toNumber(),
        Average: sum.div(count).toNumber(),
        Minimum: min,
        Maximum: max,
      }
      return [
        (method === 'Sum' ? '' : method + ' ') +
          column.label +
          '   ' +
          display(result[method], column),
      ]
    })
    .join('      /      ')
}
