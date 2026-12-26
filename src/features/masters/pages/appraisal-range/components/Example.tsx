import { useState } from 'react'
import { CurrencyInput } from '@/components/form/fields'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import type { Draft } from '../../../types'
import { exampleAllowance } from '../content/allowance'

export function Example({ values }: { values: Draft }) {
  const [amount, setAmount] = useState('')
  const display = useDisplay()
  const allowance = exampleAllowance(amount, values)
  return (
    <section className="lm-example">
      <CurrencyInput
        label="Example appraisal"
        aria-label="Example appraisal"
        inputMode="decimal"
        maxLength={15}
        placeholder="0.00"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />

      <output aria-live="polite">
        {allowance
          ? 'Example advance · ' + display.money(allowance)
          : amount
            ? 'Check the percentage and enter an amount within this band.'
            : 'This example is never saved.'}
      </output>
    </section>
  )
}
