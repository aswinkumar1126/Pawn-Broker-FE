import { useState } from 'react'
import { Copy } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { FloatingPanel } from '@/components/ui/floating-panel'
import { TextField, SelectField } from '@/components/form/fields'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { calculate } from '../content/calculate'
import { operations } from '../constants/options'
import type { Operation } from '../types'

export function Calculator({ open, close }: { open: boolean; close: () => void }) {
  const [mode, setMode] = useState<Operation>('Simple interest')
  const [left, setLeft] = useState(''),
    [right, setRight] = useState(''),
    [months, setMonths] = useState('1')
  const format = useDisplay()
  const result = calculate(mode, left, right, months)
  const interest = mode === 'Simple interest'
  return (
    <FloatingPanel
      open={open}
      onOpenChange={(v) => {
        if (!v) close()
      }}
      title="Financial calculator"
    >
      <div className="grid gap-3">
        <SelectField
          label="Calculation"
          options={operations}
          value={mode}
          onChange={(e) => setMode(e.target.value as Operation)}
        />
        <div className="grid grid-cols-2 gap-3">
          <TextField
            label={interest ? 'Principal' : 'First value'}
            value={left}
            inputMode="decimal"
            onChange={(e) => setLeft(e.target.value)}
          />
          <TextField
            label={
              interest
                ? 'Monthly rate (%)'
                : mode === 'Percentage'
                  ? 'Percentage (%)'
                  : 'Second value'
            }
            inputMode="decimal"
            value={right}
            onChange={(e) => setRight(e.target.value)}
          />
        </div>
        {interest && (
          <TextField
            label="Months"
            value={months}
            inputMode="decimal"
            onChange={(e) => setMonths(e.target.value)}
          />
        )}
        <div className="rounded-xl bg-accent p-4 text-xs text-accent-foreground">
          {interest ? 'Simple interest' : 'Result'}
          <output className="block text-lg font-semibold wrap-anywhere">
            {result
              ? format.hideAmounts
                ? '••••••'
                : interest
                  ? format.money(result.amount)
                  : result.amount
              : '—'}
          </output>
          {result?.total && (
            <p className="wrap-anywhere">
              Principal + interest · {format.money(result.total)}
            </p>
          )}
          {!result && left && right && (
            <p role="alert">
              {mode === 'Divide' && Number(right) === 0
                ? 'Cannot divide by zero.'
                : 'Check the values and decimal places.'}
            </p>
          )}
        </div>
        <div className="flex justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setLeft('')
              setRight('')
              setMonths('1')
            }}
          >
            Clear
          </Button>
          <Button
            size="sm"
            disabled={!result || format.hideAmounts}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(result!.amount)
                toast.success('Result copied.')
              } catch {
                toast.error('Clipboard unavailable.')
              }
            }}
          >
            <Copy size={14} />
            Copy result
          </Button>
        </div>
      </div>
    </FloatingPanel>
  )
}
