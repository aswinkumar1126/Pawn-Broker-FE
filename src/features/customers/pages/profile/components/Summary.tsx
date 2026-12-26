import { useState } from 'react'
import { ChevronDown, Gem, HandCoins, Percent, Wallet } from 'lucide-react'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { useClock } from '@/features/approvals/pages/desk/hooks/use-reminders'
import { HelpTip } from '@/features/guidance/components/HelpTip'
import { LoanStateBadge } from './LoanStateBadge'
import { weightUnit } from '@/lib/weight'
import { balanceOf } from '../content/balance'
import { unposted } from '../content/profile'
import type { Profile } from '../types'

export function Summary({ profile }: { profile: Profile }) {
  const format = useDisplay()
  const now = useClock((s) => s.now)
  const [active, open] = useState<string>()
  const { totals, holdings } = profile
  const waiting = unposted(profile)
  const tiles = [
    {
      label: 'Outstanding balance',
      topic: 'outstanding',
      icon: Wallet,
      value: format.money(totals.total),
      hint: waiting
        ? format.money(waiting) + ' in requests, not posted'
        : 'All open loans',
    },
    {
      label: 'Interest due',
      topic: 'interest',
      icon: Percent,
      value: format.money(totals.interest),
      hint: format.money(totals.paid) + ' paid so far',
    },
    {
      label: 'Active loans',
      icon: HandCoins,
      value: String(totals.loans),
      hint: holdings.length + ' in total',
    },
    {
      label: 'Pledged gold',
      topic: 'weight',
      icon: Gem,
      value: format.weight(totals.weight) + ' ' + weightUnit,
      hint: 'Net weight held now',
    },
  ] as const
  const chosen = tiles.find((t) => t.label === active)
  return (
    <section aria-label="Financial summary">
      <div className="c360-tiles">
        {tiles.map(({ label, icon: Icon, value, hint, ...tile }) => (
          <div
            key={label}
            className="ui-panel c360-tile"
            data-open={active === label}
          >
            <button
              aria-expanded={active === label}
              onClick={() => open(active === label ? undefined : label)}
            >
              <Icon size={18} />
              <span>
                <small>{label}</small>
                <strong>{value}</strong>
                <em>{hint}</em>
              </span>
              <ChevronDown size={15} />
            </button>
            {'topic' in tile && <HelpTip topic={tile.topic} />}
          </div>
        ))}
      </div>
      {chosen && (
        <div
          className="ui-panel c360-breakdown"
          role="region"
          aria-label={chosen.label + ' by loan'}
        >
          <table>
            <thead>
              <tr>
                <th>Loan</th>
                <th>Status</th>
                <th>Principal left</th>
                <th>Interest due</th>
                <th>Total due</th>
                <th>Net weight</th>
              </tr>
            </thead>
            <tbody>
              {holdings.map((holding) => {
                const balance = balanceOf(holding, now)
                return (
                  <tr key={holding.loan.reference}>
                    <td>{holding.loan.reference}</td>
                    <td>
                      <LoanStateBadge state={holding.state} />
                    </td>
                    <td>{format.money(balance.principal)}</td>
                    <td>{format.money(balance.interest)}</td>
                    <td>{format.money(balance.total)}</td>
                    <td>
                      {format.weight(holding.loan.weight)} {weightUnit}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
