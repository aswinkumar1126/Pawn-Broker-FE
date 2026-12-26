import { weightUnit } from '@/lib/weight'
import { loanLines } from './lines'
import type { Loan } from '@/app/demo'
import type { Source } from '@/features/report-export/types'
import { data } from '@/features/report-export/content/model'

export function loanSource(loans: Loan[], title: string, grouped = false): Source {
  const detail = (loan: Loan) =>
    data(
      loan.reference,
      loan.customer.label,
      loan.packet,
      loan.item,
      loan.purity,
      loan.weight,
      loan.amount,
      loan.status,
    )
  const rows = loans.map(detail)
  const report: Source = {
    title,
    filename: title.toLowerCase().replaceAll(' ', '-'),
    rows,
    columns: [
      { label: 'Loan ID', width: 19 },
      { label: 'Customer', sensitive: 'name', width: 23 },
      { label: 'Packet', width: 14 },
      { label: 'Item', width: 15 },
      { label: 'Purity', width: 11 },
      { label: 'Net wt (' + weightUnit + ')', width: 15, format: 'weight' },
      { label: 'Amount (INR)', width: 19, format: 'amount' },
      { label: 'Status', width: 14 },
    ],
  }
  if (!grouped) return report
  const lines = loanLines(loans)
  report.grouped = [...lines.rows, ...lines.footer].map(
    ({ kind, label, loan, weight, amount }) =>
      loan
        ? detail(loan)
        : { kind, cells: [label, '', '', '', '', weight ?? '', amount ?? '', ''] },
  )
  return report
}
