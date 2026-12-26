import { ShieldCheck, ReceiptText } from 'lucide-react'
import { useDisplaySettings } from '../hooks/use-display'
export function DisplaySample() {
  const { settings, format } = useDisplaySettings()
  const rows = [
    ['Customer', format.customer('Ananya Rao')],
    ['Mobile', format.phone('98765 42018')],
    ['Recorded', format.timestamp('2026-04-21T15:12:00+05:30') + ' ' + format.zone],
    ['Net weight', format.weight('18.3756') + ' gm'],
    ['Loan amount', format.money(1234567.89)],
  ]
  return (
    <div className="sample-panel display-sample">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong className="flex items-center gap-2">
          <ReceiptText size={16} />
          GL-2048
        </strong>
        {settings.privacy && (
          <span className="flex items-center gap-1 text-brand-ink">
            <ShieldCheck size={14} />
            Privacy on
          </span>
        )}
      </div>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
