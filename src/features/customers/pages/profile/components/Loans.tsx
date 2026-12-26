import { useState } from 'react'
import { FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DataState } from '@/components/ui/data-state'
import { useClock } from '@/features/approvals/pages/desk/hooks/use-reminders'
import { HelpTip } from '@/features/guidance/components/HelpTip'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { recordId } from '@/features/workspace/content/tabs'
import { useTabNavigation } from '@/features/workspace/hooks/use-navigation'
import { weightUnit } from '@/lib/weight'
import type { PaymentKind } from '../constants/options'
import { balanceOf } from '../content/balance'
import { daysUntil } from '../content/dates'
import type { Profile } from '../types'
import { LoanStateBadge } from './LoanStateBadge'

const filters = ['All', 'Active', 'Overdue', 'Pending', 'Redeemed', 'Closed'] as const
export function Loans({
  profile,
  pay,
}: {
  profile: Profile
  pay: (kind: PaymentKind, loan: string) => void
}) {
  const format = useDisplay()
  const now = useClock((s) => s.now)
  const { go } = useTabNavigation()
  const [filter, setFilter] = useState<(typeof filters)[number]>('All')
  const count = (name: string) =>
    name === 'All'
      ? profile.holdings.length
      : profile.holdings.filter((h) => h.state === name).length
  const list = profile.holdings.filter((h) => filter === 'All' || h.state === filter)
  return (
    <>
      <div
        className="c360-filters"
        role="group"
        aria-label="Filter loans"
      >
        {filters.map((name) => (
          <button
            key={name}
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
          >
            {name} · {count(name)}
          </button>
        ))}
      </div>
      <div className="c360-cards">
        {list.map((holding) => {
          const { loan, state } = holding
          const balance = balanceOf(holding, now)
          const open = state === 'Active' || state === 'Overdue'
          const elapsed = daysUntil(holding.opened, now)
          const total = daysUntil(holding.opened, Date.parse(holding.maturity))
          const progress = Math.min(100, Math.round((elapsed / total) * 100))
          return (
            <article
              key={loan.reference}
              className="ui-panel c360-loan"
              aria-label={'Loan ' + loan.reference}
            >
              <header>
                <div>
                  <h3>{loan.reference}</h3>
                  <small>
                    {loan.packet} · {loan.item} {loan.purity} ·{' '}
                    {format.weight(loan.weight)} {weightUnit}
                  </small>
                </div>
                <LoanStateBadge state={state} />
              </header>
              <dl>
                <div>
                  <dt>Loan amount</dt>
                  <dd>{format.money(loan.amount)}</dd>
                </div>
                <div>
                  <dt>Principal left</dt>
                  <dd>{format.money(balance.principal)}</dd>
                </div>
                <div>
                  <dt>Interest due</dt>
                  <dd>{format.money(balance.interest)}</dd>
                </div>
              </dl>
              {open && (
                <progress
                  className="soft-meter"
                  aria-label="Loan term passed"
                  max="100"
                  value={progress}
                />
              )}
              <p className="text-xs text-muted-foreground">
                {state === 'Pending'
                  ? 'Requested ' + format.day(holding.opened)
                  : 'Opened ' +
                    format.day(holding.opened) +
                    (holding.closed
                      ? ' · Closed ' + format.day(holding.closed)
                      : ' · Matures ' + format.day(holding.maturity))}
                {open && <HelpTip topic="maturity" />}
              </p>
              <footer>
                {!holding.past && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => go(recordId(loan.reference))}
                  >
                    <FileText size={14} />
                    Open loan
                  </Button>
                )}
                {open && (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => pay('Interest payment', loan.reference)}
                    >
                      Interest
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => pay('Repayment', loan.reference)}
                    >
                      Repay
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => pay('Redemption', loan.reference)}
                    >
                      Redeem
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => pay('Renewal', loan.reference)}
                    >
                      Renew
                    </Button>
                  </>
                )}
              </footer>
            </article>
          )
        })}
      </div>
      {!list.length && (
        <DataState
          state="empty"
          message={'No ' + filter.toLowerCase() + ' loans'}
        />
      )}
    </>
  )
}
