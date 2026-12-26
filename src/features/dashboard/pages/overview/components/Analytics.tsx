import { ArrowUpRight, Building2, Target } from 'lucide-react'
import { branches } from '@/app/demo'
import { useWorkspace } from '@/app/workspace'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { Card } from '@/components/ui/card'
import { defaultGoals } from '../constants/options'
import type { Layout } from '../types'
import { period } from '../content/series'

type Props = { layout: Layout; open?: (index: number) => void }
export function Branches({ layout, open }: Props) {
  const format = useDisplay()
  const branch = useWorkspace((s) => s.branch)
  const data = branches.map((b) => ({
    ...period(b.index, layout.months).current,
    branch: b,
  }))
  const max = Math.max(...data.map((d) => Math.max(d.disbursed, d.collected)), 1)
  return (
    <Card>
      <h2 className="flex items-center gap-2">
        <Building2 size={16} />
        Branch comparison
      </h2>
      <p className="db-caption">
        Collections as a share of disbursements ·{' '}
        {period(branch.index, layout.months).label}
      </p>
      {format.hideAmounts ? (
        <p className="db-caption">Amounts hidden in privacy mode</p>
      ) : (
        data.map((row) => (
          <button
            key={row.branch.costId}
            className="db-branch"
            disabled={!open}
            onClick={() => open?.(row.branch.index)}
          >
            <span className="db-line">
              <strong>
                {row.branch.name}
                {row.branch === branch ? ' · Current' : ''}
              </strong>
              <span>
                {((100 * row.collected) / row.disbursed).toFixed(1)}%{' '}
                {open && <ArrowUpRight size={13} />}
              </span>
            </span>
            <span className="db-track">
              <i style={{ width: (row.disbursed / max) * 100 + '%' }} />
              <i style={{ width: (row.collected / max) * 100 + '%' }} />
            </span>
            <small>
              Disbursed {format.money(row.disbursed)} · Collected{' '}
              {format.money(row.collected)}
            </small>
          </button>
        ))
      )}
    </Card>
  )
}
export function Goals({ layout, open }: Props) {
  const format = useDisplay()
  const branch = useWorkspace((s) => s.branch)
  const data = period(branch.index, layout.months)
  const goals = layout.goals[branch.costId] ?? defaultGoals
  return (
    <Card>
      <div className="db-line">
        <h2 className="flex items-center gap-2">
          <Target size={16} />
          Target vs achievement
        </h2>
        {open && (
          <button
            aria-label="Target report"
            onClick={() => open(branch.index)}
          >
            <ArrowUpRight size={16} />
          </button>
        )}
      </div>
      <p className="db-caption">
        {branch.name} · {data.label} · {layout.goals[branch.costId] ? 'Custom' : 'Sample'}{' '}
        targets
      </p>
      {format.hideAmounts ? (
        <p className="db-caption">Amounts hidden in privacy mode</p>
      ) : (
        (['disbursed', 'collected'] as const).map((key) => {
          const goal = goals[key] * layout.months
          const value = data.current[key]
          const percentage = (100 * value) / goal
          return (
            <div
              className="db-goal"
              key={key}
            >
              <div className="db-line">
                <strong>{key === 'collected' ? 'Collections' : 'Disbursements'}</strong>
                <b>{percentage.toFixed(1)}%</b>
              </div>
              <div className="db-track">
                <i style={{ width: Math.min(100, percentage) + '%' }} />
              </div>
              <small>
                {format.money(value)} of {format.money(goal)} ·{' '}
                {format.money(Math.abs(goal - value))}{' '}
                {goal > value ? 'remaining' : 'above target'}
              </small>
            </div>
          )
        })
      )}
    </Card>
  )
}
