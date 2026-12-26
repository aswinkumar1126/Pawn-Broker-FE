import { useState } from 'react'
import { ArrowRight, CircleAlert, Info, TriangleAlert } from 'lucide-react'
import type { Alert } from '../content/alerts'

const icons = { danger: CircleAlert, warning: TriangleAlert, info: Info }
export function Alerts({
  alerts,
  run,
}: {
  alerts: Alert[]
  run: (alert: Alert) => void
}) {
  const [all, show] = useState(false)
  if (!alerts.length) return null
  const many = alerts.length > 4
  const visible = all || !many ? alerts : alerts.slice(0, 3)
  return (
    <section
      className="c360-alerts"
      aria-label="Customer alerts"
    >
      {visible.map((alert) => {
        const Icon = icons[alert.tone]
        return (
          <div
            key={alert.id}
            data-tone={alert.tone}
          >
            <Icon size={17} />
            <span>
              <strong>{alert.title}</strong>
              <small>{alert.detail}</small>
            </span>
            <button onClick={() => run(alert)}>
              {alert.action}
              <ArrowRight size={13} />
            </button>
          </div>
        )
      })}
      {many && (
        <button
          className="c360-more"
          aria-expanded={all}
          onClick={() => show(!all)}
        >
          {all ? 'Show fewer alerts' : 'Show ' + (alerts.length - 3) + ' more'}
        </button>
      )}
    </section>
  )
}
