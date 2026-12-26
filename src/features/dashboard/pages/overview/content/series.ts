import { months } from '../constants/options'
import type { Flow } from '../types'
import type { Loan } from '@/app/demo'

const disbursed = [12, 18, 15, 23, 20, 27, 24, 32, 26, 33, 31, 38]
const collected = [7, 11, 9, 15, 12, 18, 14, 21, 17, 24, 22, 27]
// Both years are illustrative. Store amounts in rupees so charts and exports agree.
function sampleHistory(index: number, year: number): Flow[] {
  return months.map((month, i) => ({
    month: month + ' ' + year,
    disbursed: (disbursed[i] - index * ((i % 3) + 2) - (year === 2025 ? 3 : 0)) * 100000,
    collected: (collected[i] - index * ((i % 2) + 1) - (year === 2025 ? 1 : 0)) * 100000,
  }))
}
export function sumFlow(rows: Flow[]) {
  return rows.reduce(
    (s, row) => ({
      disbursed: s.disbursed + row.disbursed,
      collected: s.collected + row.collected,
    }),
    { disbursed: 0, collected: 0 },
  )
}
export function period(index: number, count: number) {
  const sample = [...sampleHistory(index, 2025), ...sampleHistory(index, 2026)]
  const rows = sample.slice(-count)
  const previous = sample.slice(-count * 2, -count)
  return {
    rows,
    previous,
    current: sumFlow(rows),
    prior: sumFlow(previous),
    label: rangeLabel(rows),
    priorLabel: rangeLabel(previous),
  }
}
export function rangeLabel(rows: Flow[]) {
  return rows.length === 1
    ? rows[0].month
    : rows[0].month.slice(0, 3) + ' – ' + rows[rows.length - 1].month
}
export function delta(value: number, before: number) {
  if (!before) return '—'
  const diff = ((value - before) / before) * 100
  return (diff > 0 ? '+' : '') + diff.toFixed(1) + '%'
}
export function matchingLoans(loans: Loan[], key: string) {
  return loans.filter((row) => {
    if (key === 'Gold pledged' || key === 'Loan portfolio')
      return row.status === 'Active' || row.status === 'Overdue'
    return key.startsWith(row.status)
  })
}
