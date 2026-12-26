import { useState } from 'react'
import { branches } from '@/app/demo'
import { useWorkspace } from '@/app/workspace'
import { Modal } from '@/components/ui/overlay'
import { Button } from '@/components/ui/button'
import { ExportButton } from '@/features/report-export/components/ExportButton'
import { loanSource } from '@/features/loans/pages/register/content/export'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { data } from '@/features/report-export/content/model'
import type { Source } from '@/features/report-export/types'
import { defaultGoals } from '../constants/options'
import type { ReportView, Layout } from '../types'
import { period, matchingLoans } from '../content/series'

type Props = {
  view: ReportView
  layout: Layout
  close: () => void
  compare: boolean
  targets: boolean
}
export function Report({ view, layout, close, compare, targets }: Props) {
  const { branch, inspect } = useWorkspace()
  const format = useDisplay()
  const [month, setMonth] = useState(view.kind === 'flow' ? view.month : undefined)
  if (view.kind === 'loans') {
    const loans = matchingLoans(branch.loans, view.metric)
    return (
      <Modal
        open
        title={view.metric}
        description={branch.name + ' · ' + loans.length + ' matching loan records'}
        onOpenChange={(v) => {
          if (!v) close()
        }}
      >
        <div className="mb-4 max-h-[54dvh] divide-y divide-border overflow-y-auto">
          {loans.map((loan) => (
            <button
              key={loan.reference}
              className="db-line w-full py-3 text-left text-sm hover:text-brand-ink"
              onClick={() => {
                close()
                inspect(loan)
              }}
            >
              <span>
                {format.customer(loan.customer.label)}
                <small className="block text-xs text-muted-foreground">
                  {loan.reference} · {loan.status}
                </small>
              </span>
              <strong>
                {format.money(loan.amount)}
                <small className="block text-right text-xs">
                  {format.weight(loan.weight)} gm
                </small>
              </strong>
            </button>
          ))}
        </div>
        <ExportButton source={() => loanSource(loans, view.metric)} />
      </Modal>
    )
  }
  const unit = branches[view.branch]
  const history = period(unit.index, layout.months)

  const goals = layout.goals[unit.costId] ?? defaultGoals
  const title = unit.name + ' · ' + (month || history.label)
  const labels = [
    'Month',
    'Disbursed',
    'Collected',
    ...(compare ? ['Prior month', 'Prior disbursed', 'Prior collected'] : []),
    ...(targets ? ['Disbursement target', 'Collection target'] : []),
  ]
  const source = (): Source => ({
    title,
    scope: unit.name + ' Branch',
    filename: 'cash-flow-' + unit.costId,
    columns: labels.map((label, i) => ({
      label,
      width: i > 2 ? 23 : 16,
      format: !label.toLowerCase().includes('month') ? 'amount' : undefined,
    })),
    rows: history.rows
      .map((row, i) =>
        data(
          row.month,
          row.disbursed,
          row.collected,
          ...(compare
            ? [
                history.previous[i].month,
                history.previous[i].disbursed,
                history.previous[i].collected,
              ]
            : []),
          ...(targets ? [goals.disbursed, goals.collected] : []),
        ),
      )
      .filter((row) => !month || row.cells[0] === month),
  })
  return (
    <Modal
      wide
      open
      title={title}
      description={
        'Sample cash flow in rupees' +
        (compare ? ' · Includes prior period ' + history.priorLabel : '')
      }
      onOpenChange={(v) => {
        if (!v) close()
      }}
    >
      <div className="db-line mb-4">
        <select
          aria-label="Report month"
          className="period-select"
          value={month ?? ''}
          onChange={(e) => setMonth(e.target.value || undefined)}
        >
          <option value="">All months</option>
          {history.rows.map((r) => (
            <option key={r.month}>{r.month}</option>
          ))}
        </select>
        <ExportButton source={source} />
      </div>
      <div className="db-table">
        <table>
          <thead>
            <tr>
              {labels.map((l) => (
                <th key={l}>{l}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {source().rows.map((row, i) => (
              <tr key={i}>
                {row.cells.map((value, j) => (
                  <td key={j}>
                    {typeof value === 'number' ? format.money(value) : value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {month && (
        <Button
          className="mt-4"
          size="sm"
          variant="outline"
          onClick={() => setMonth(undefined)}
        >
          Show full period
        </Button>
      )}
    </Modal>
  )
}
