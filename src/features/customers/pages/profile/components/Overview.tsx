import type { ReactNode } from 'react'
import { ArrowRight, Pin } from 'lucide-react'
import { FinancialSummary } from '@/components/business/finance'
import { useClock } from '@/features/approvals/pages/desk/hooks/use-reminders'
import {
  useDisplay,
  useDisplaySettings,
} from '@/features/settings/pages/appearance/hooks/use-display'
import type { TabName } from '../constants/options'
import { balanceOf } from '../content/balance'
import { noon } from '../content/dates'
import type { Profile } from '../types'
import { LoanStateBadge } from './LoanStateBadge'
import { SmartTimeline } from './SmartTimeline'

function Panel({
  title,
  more,
  children,
}: {
  title: string
  more?: () => void
  children: ReactNode
}) {
  return (
    <section
      className="ui-panel c360-box"
      aria-label={title}
    >
      <h2>
        {title}
        {more && (
          <button
            aria-label={'Open ' + title.toLowerCase()}
            onClick={more}
          >
            <ArrowRight size={15} />
          </button>
        )}
      </h2>
      {children}
    </section>
  )
}

export function Overview({
  profile,
  available,
  show,
  receipt,
}: {
  profile: Profile
  available: TabName[]
  show: (tab: TabName) => void
  receipt: (id: string) => void
}) {
  const format = useDisplay()
  const privacy = useDisplaySettings((s) => s.settings.privacy)
  const now = useClock((s) => s.now)
  const { record, open } = profile
  const pinned = record.notes.filter((n) => n.pinned)
  const next = record.followUps
    .filter((f) => !f.done)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3)
  return (
    <div className="c360-overview">
      <div>
        <Panel
          title="Open loans"
          more={() => show('loans')}
        >
          {open.map((holding) => (
            <div
              key={holding.loan.reference}
              className="c360-line"
            >
              <span>
                <strong>{holding.loan.reference}</strong>
                <small>Matures {format.day(holding.maturity)}</small>
              </span>
              <LoanStateBadge state={holding.state} />
              <b>{format.money(balanceOf(holding, now).total)}</b>
            </div>
          ))}
          {!open.length && <p className="c360-empty">No open loans.</p>}
        </Panel>
        {available.includes('timeline') && (
          <Panel
            title="Recent activity"
            more={() => show('timeline')}
          >
            <SmartTimeline
              compact
              limit={5}
              profile={profile}
              receipt={receipt}
              show={show}
            />
          </Panel>
        )}
      </div>
      <div>
        {available.includes('notes') && (
          <Panel
            title="Pinned notes"
            more={() => show('notes')}
          >
            {pinned.map((note) => (
              <p
                key={note.id}
                className="c360-pin"
              >
                <Pin size={13} />
                {privacy ? 'Hidden in privacy mode' : note.text}
              </p>
            ))}
            {!pinned.length && <p className="c360-empty">Nothing is pinned.</p>}
          </Panel>
        )}
        {available.includes('followups') && (
          <Panel
            title="Next follow-ups"
            more={() => show('followups')}
          >
            {next.map((item) => (
              <div
                key={item.id}
                className="c360-line"
              >
                <span>
                  <strong>{privacy ? 'Details hidden' : item.title}</strong>
                  <small>
                    {item.kind} · {format.day(noon(item.date))}
                  </small>
                </span>
              </div>
            ))}
            {!next.length && <p className="c360-empty">Nothing is scheduled.</p>}
          </Panel>
        )}
        <Panel title="About the customer">
          <FinancialSummary
            rows={[
              { label: 'Occupation', value: record.details.occupation || '—' },
              { label: 'Customer since', value: format.day(profile.since) },
              { label: 'Interest paid', value: format.money(profile.totals.paid) },
              {
                label: 'Finished loans',
                value: profile.holdings.filter((h) => h.closed).length,
              },
            ]}
          />
        </Panel>
      </div>
    </div>
  )
}
