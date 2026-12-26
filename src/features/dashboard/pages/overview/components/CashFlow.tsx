import {
  ZIndexLayer,
  DefaultZIndexes,
  usePlotArea,
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartNoAxesColumn, ChartSpline, ArrowUpRight } from 'lucide-react'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { useWorkspace } from '@/app/workspace'
import { Card } from '@/components/ui/card'
import { period, delta } from '../content/series'
import type { Builder } from '../hooks/use-widgets'

// Resolve taps directly from the plot. A touch or fast click can precede the hover tooltip.
function MonthTargets({
  months,
  bars,
  open,
}: {
  months: string[]
  bars: boolean
  open: (month: string) => void
}) {
  const plot = usePlotArea()
  if (!plot) return null
  const step = plot.width / (bars ? months.length : months.length - 1)
  return (
    <ZIndexLayer zIndex={DefaultZIndexes.activeDot + 1}>
      {months.map((month, i) => {
        const left = Math.max(0, (i - (bars ? 0 : 0.5)) * step)
        const right = Math.min(plot.width, (i + (bars ? 1 : 0.5)) * step)
        return (
          <rect
            key={month}
            x={plot.x + left}
            y={plot.y}
            width={right - left}
            height={plot.height}
            fill="transparent"
            onClick={() => open(month)}
          />
        )
      })}
    </ZIndexLayer>
  )
}

export function CashFlow({
  builder: b,
  open,
}: {
  builder: Builder
  open?: (month?: string) => void
}) {
  const index = useWorkspace((s) => s.branch.index)
  const format = useDisplay()
  const { layout, options } = b
  const interactive = b.enabled && options.dashboardCharts
  const compare = b.enabled && options.dashboardCompare && layout.compare
  const bars = interactive && layout.chart === 'Bars'
  const data = period(index, layout.months)
  const chartHeight = Math.max(172, (layout.sizes['Cash flow']?.height ?? 0) - 164)
  return (
    <Card className="db-flow">
      <div className="db-line">
        <h2>Cash flow</h2>
        <div className="db-tools">
          {interactive && (
            <div className="db-tabs">
              {(['Area', 'Bars'] as const).map((type) => (
                <button
                  key={type}
                  aria-label={type + ' chart'}
                  aria-pressed={layout.chart === type}
                  onClick={() => b.patch({ chart: type })}
                >
                  {type === 'Area' ? (
                    <ChartSpline size={15} />
                  ) : (
                    <ChartNoAxesColumn size={15} />
                  )}
                </button>
              ))}
            </div>
          )}
          {open && (
            <button
              aria-label="Cash flow report"
              onClick={() => open()}
            >
              <ArrowUpRight size={16} />
            </button>
          )}
        </div>
      </div>
      {format.hideAmounts ? (
        <p className="py-12 text-center text-xs text-muted-foreground">
          Amounts hidden in privacy mode
        </p>
      ) : (
        <>
          <div className="db-totals">
            {(['disbursed', 'collected'] as const).map((key) => (
              <div key={key}>
                <span>{key === 'disbursed' ? 'Disbursed' : 'Collected'}</span>
                <strong>{format.money(data.current[key])}</strong>
                {compare && (
                  <small>
                    {delta(data.current[key], data.prior[key])} vs {data.priorLabel}
                  </small>
                )}
              </div>
            ))}
          </div>
          <ResponsiveContainer
            width="100%"
            height={chartHeight}
          >
            <ComposedChart
              data={data.rows}
              margin={{ top: 10, right: 15, left: -6, bottom: 0 }}
              style={{ cursor: interactive && open ? 'pointer' : 'default' }}
            >
              <defs>
                <linearGradient
                  id="db-payments"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    stopColor="var(--brand-ink)"
                    stopOpacity={0.22}
                  />
                  <stop
                    offset="1"
                    stopColor="var(--brand-ink)"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                vertical={false}
                stroke="var(--border)"
                strokeDasharray="4 4"
              />
              <XAxis
                dataKey="month"
                tickFormatter={(v) => String(v).slice(0, 3)}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                fontSize={11}
                stroke="var(--muted-foreground)"
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                fontSize={10}
                tickFormatter={(value) => Number(value) / 100000 + 'L'}
                stroke="var(--muted-foreground)"
              />
              {interactive && (
                <Tooltip
                  contentStyle={{
                    background: 'var(--card)',
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    fontSize: 'var(--text-xs)',
                  }}
                  formatter={(v) => format.money(Number(v))}
                  cursor={{ stroke: 'var(--border)', fill: 'var(--muted)' }}
                />
              )}
              {(['disbursed', 'collected'] as const).map((key, i) => {
                const color = i ? 'var(--chart-secondary)' : 'var(--brand-ink)'
                const name = i ? 'Collected' : 'Disbursed'
                return bars ? (
                  <Bar
                    key={key}
                    dataKey={key}
                    name={name}
                    fill={color}
                    radius={[4, 4, 0, 0]}
                    isAnimationActive={false}
                  />
                ) : (
                  <Area
                    key={key}
                    type="monotone"
                    dataKey={key}
                    name={name}
                    isAnimationActive={false}
                    stroke={color}
                    fill={i ? 'transparent' : 'url(#db-payments)'}
                    strokeWidth={2.5}
                    activeDot={interactive}
                  />
                )
              })}
              {interactive && open && (
                <MonthTargets
                  months={data.rows.map((row) => row.month)}
                  bars={bars}
                  open={open}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </>
      )}
    </Card>
  )
}
