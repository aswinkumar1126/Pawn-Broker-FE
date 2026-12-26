import type { ReactNode } from 'react'
import { CurrencyInput, TextField } from '@/components/form/fields'
import { HelpTip } from '@/features/guidance/components/HelpTip'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { cashResult } from '../content/cash'
import type { CashField, Day } from '../types'

const labels: Record<CashField, string> = {
  opening: 'Opening balance',
  received: 'Cash received',
  paid: 'Cash paid out',
  closing: 'Closing count',
}
export function Cash({
  day,
  update,
  children,
}: {
  day: Day
  update: (patch: Partial<Day>) => void
  children?: ReactNode
}) {
  const format = useDisplay()
  const { expected, difference } = cashResult(day)
  if (format.hideAmounts)
    return <p className="text-sm">Turn off privacy mode to work with the cash balance.</p>
  return (
    <div className="grid gap-4">
      {(Object.keys(labels) as CashField[]).map((key) => (
        <CurrencyInput
          key={key}
          label={labels[key]}
          value={day[key]}
          onChange={(e) => update({ [key]: e.target.value })}
        />
      ))}
      <dl className="grid gap-2 rounded-xl bg-muted p-4 text-sm">
        <div className="flex justify-between">
          <dt>Cash that should be there</dt>
          <dd className="font-semibold">
            {expected === undefined ? '—' : format.money(expected)}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt>
            Difference <HelpTip topic="difference" />
          </dt>
          <dd
            className={
              difference
                ? 'font-semibold text-destructive'
                : 'font-semibold text-brand-ink'
            }
          >
            {difference === undefined
              ? '—'
              : difference === 0
                ? 'Matches'
                : format.money(difference)}
          </dd>
        </div>
      </dl>
      {!!difference && (
        <TextField
          label="Reason for the difference"
          required
          maxLength={200}
          value={day.remark}
          onChange={(e) => update({ remark: e.target.value })}
        />
      )}
      {children}
    </div>
  )
}
