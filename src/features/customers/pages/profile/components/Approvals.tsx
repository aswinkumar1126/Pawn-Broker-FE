import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { DataState } from '@/components/ui/data-state'
import { StatusBadge } from '@/components/ui/status-badge'
import { people } from '@/features/approvals/pages/desk/constants/options'
import { assigned, latest } from '@/features/approvals/pages/desk/content/workflow'
import { useApprovals } from '@/features/approvals/pages/desk/hooks/use-approvals'
import {
  useDisplay,
  useDisplaySettings,
} from '@/features/settings/pages/appearance/hooks/use-display'
import type { Profile } from '../types'

const modes = {
  Pending: 'pending',
  Approved: 'success',
  Rejected: 'error',
  Returned: 'warning',
} as const
export function Approvals({ profile }: { profile: Profile }) {
  const format = useDisplay()
  const privacy = useDisplaySettings((s) => s.settings.privacy)
  if (!profile.requests.length)
    return (
      <DataState
        state="empty"
        message="No approval requests for this customer"
      />
    )
  return (
    <div className="c360-cards">
      {profile.requests.map((request) => {
        const next = assigned(request)
        return (
          <article
            key={request.id}
            className="ui-panel c360-loan"
            aria-label={'Request ' + request.reference}
          >
            <header>
              <div>
                <h3>{request.kind}</h3>
                <small>
                  {request.reference} · {format.money(latest(request).amount)}
                </small>
              </div>
              <StatusBadge
                mode={modes[request.status]}
                label={request.status}
              />
            </header>
            {next && (
              <p className="text-xs">
                Waiting for {people[next].name}, {people[next].role.toLowerCase()}
              </p>
            )}
            <ol className="c360-history">
              {request.history.map((step, i) => (
                <li key={i}>
                  <strong>{step.action}</strong> · {people[step.by].name}
                  <small>
                    {format.timestamp(new Date(step.at).toISOString())}
                    {step.note && ' · ' + (privacy ? 'Note hidden' : step.note)}
                  </small>
                </li>
              ))}
            </ol>
            <footer>
              <Link
                to="/approvals"
                className="c360-link"
                onClick={() => useApprovals.setState({ focus: request.id })}
              >
                Open in approval desk
                <ArrowRight size={13} />
              </Link>
            </footer>
          </article>
        )
      })}
    </div>
  )
}
