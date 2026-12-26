import NumberFlow from '@number-flow/react'
import { Line, LineChart, ResponsiveContainer } from 'recharts'
export function MetricCard({
  label,
  value,
  history,
}: {
  label: string
  value: number
  history: number[]
}) {
  return (
    <article className="max-w-sm rounded-xl border border-border bg-card p-5 shadow-sm">
      <h2 className="text-sm font-medium">{label}</h2>
      <div className="mt-2 flex items-center justify-between gap-4">
        <NumberFlow
          className="text-lg font-semibold tabular-nums"
          value={value}
        />
        <div
          aria-hidden="true"
          className="w-32 text-brand-ink"
        >
          <ResponsiveContainer
            width="100%"
            height={48}
          >
            <LineChart data={history.map((count) => ({ count }))}>
              <Line
                dataKey="count"
                type="monotone"
                dot={false}
                stroke="currentColor"
                strokeWidth={2}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <span className="sr-only">History: {history.join(', ')}</span>
    </article>
  )
}
