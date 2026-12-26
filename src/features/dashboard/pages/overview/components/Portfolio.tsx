import { Link } from '@tanstack/react-router'
import {
  Wallet,
  HandCoins,
  Clock3,
  TriangleAlert,
  Scale,
  CircleCheck,
  ArrowDownLeft,
  ArrowUpRight,
} from 'lucide-react'
import { useWorkspace } from '@/app/workspace'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { matchingLoans, period, delta } from '../content/series'
import type { Metric, ReportView } from '../types'
import type { Builder } from '../hooks/use-widgets'

const icons = {
  'Loan portfolio': Wallet,
  'Active loans': HandCoins,
  'Pending approval': Clock3,
  'Overdue loans': TriangleAlert,
  'Closed loans': CircleCheck,
  'Gold pledged': Scale,
  Disbursed: ArrowUpRight,
  Collected: ArrowDownLeft,
}
const path = (metric: Metric) =>
  metric === 'Active loans'
    ? '/loans/active'
    : metric === 'Overdue loans'
      ? '/loans/overdue'
      : metric === 'Pending approval'
        ? '/loans/pending'
        : '/loans'

export function Portfolio({
  builder: b,
  open,
}: {
  builder: Builder
  open?: (report: ReportView) => void
}) {
  const format = useDisplay()
  const branch = useWorkspace((s) => s.branch)
  const flow = period(branch.index, b.layout.months)
  return (
    <div className="metrics">
      {b.layout.metrics.map((key) => {
        const loans = matchingLoans(branch.loans, key)
        const Icon = icons[key]
        const total = format.money(loans.reduce((sum, l) => sum + l.amount, 0))
        const type =
          key === 'Disbursed'
            ? 'disbursed'
            : key === 'Collected'
              ? 'collected'
              : undefined
        const value = type
          ? format.money(flow.current[type])
          : key === 'Loan portfolio'
            ? total
            : key === 'Gold pledged'
              ? format.weight(loans.reduce((sum, l) => sum + l.weight, 0)) + ' gm'
              : loans.length
        const note = type
          ? b.options.dashboardCompare && b.layout.compare && !format.hideAmounts
            ? delta(flow.current[type], flow.prior[type]) + ' vs ' + flow.priorLabel
            : flow.label
          : key === 'Loan portfolio' || key === 'Gold pledged'
            ? loans.length + ' open loans'
            : total
        const body = (
          <>
            <div>
              <span>
                <Icon size={18} />
              </span>
              {b.layout.labels[key]?.trim() || key}
            </div>
            <strong>{value}</strong>
            <small>{note}</small>
          </>
        )
        return open ? (
          <button
            className="summary-tile"
            key={key}
            onClick={() =>
              open(
                type
                  ? { kind: 'flow', branch: branch.index }
                  : { kind: 'loans', metric: key },
              )
            }
          >
            {body}
          </button>
        ) : (
          <Link
            key={key}
            className="summary-tile"
            to={type ? '/ledger' : path(key)}
          >
            {body}
          </Link>
        )
      })}
    </div>
  )
}
