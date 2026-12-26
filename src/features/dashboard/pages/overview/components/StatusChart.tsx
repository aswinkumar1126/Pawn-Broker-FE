import { useWorkspace } from '@/app/workspace'
import { Card } from '@/components/ui/card'

const segments = [
  ['Active', 'var(--brand-ink)'],
  ['Pending', 'var(--chart-secondary)'],
  ['Overdue', 'var(--destructive)'],
  ['Closed', 'var(--muted-foreground)'],
]

export function StatusChart({ open }: { open?: (label: string) => void }) {
  const loans = useWorkspace((state) => state.branch.loans)
  const counts = segments.map(([label, color]) => ({
    label,
    color,
    value: loans.filter((loan) => loan.status === label).length,
  }))
  const stops = counts
    .filter((segment) => segment.value > 0)
    .map(({ value, color }, index, parts) => {
      const before = parts.slice(0, index).reduce((sum, part) => sum + part.value, 0)
      const from = (100 * before) / loans.length
      const end = (100 * (before + value)) / loans.length
      return `${color} ${from}% ${end - 0.6}%,var(--card) ${end - 0.6}% ${end}%`
    })
  return (
    <Card className="status-card">
      <h2 className="text-base">Loan status</h2>
      <div className="status-body">
        <div
          className="donut"
          style={{ background: 'conic-gradient(' + stops.join(',') + ')' }}
        >
          <div>
            <strong>{loans.length}</strong>Total loans
          </div>
        </div>
        <ul>
          {counts.map(({ label, color, value }) => (
            <li key={label}>
              <button
                type="button"
                disabled={!open}
                onClick={() => open?.(label)}
              >
                <i style={{ background: color }} />
                {label}
                <b>{value}</b>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  )
}
