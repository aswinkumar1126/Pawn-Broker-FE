import { useId } from 'react'
import { Input } from '@/components/ui/input'
import type { Layout } from '../types'
import { customInputs } from '../content/conditions'

type Props = {
  page: Layout
  values: Record<string, string>
  change: (key: string, value: string) => void
}

export function CustomInputs({ page, values, change }: Props) {
  const id = useId()
  const inputs = customInputs(page)
  if (!inputs.size) return null
  return (
    <section className="mb-4 grid min-w-0 gap-3 rounded-xl border border-border bg-muted/40 p-3">
      <div>
        <strong className="text-sm">Print inputs</strong>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Test visibility for this copy. Values are never saved in the template.
        </p>
      </div>
      {Array.from(inputs, ([key, options], index) => (
        <label
          key={key}
          className="grid min-w-0 gap-1 break-words text-xs font-medium"
        >
          {key}
          <Input
            list={id + index}
            maxLength={160}
            value={Object.hasOwn(values, key) ? values[key] : ''}
            placeholder="Enter a value"
            onChange={(e) => change(key, e.target.value)}
          />
          <datalist id={id + index}>
            {Array.from(options, (value) => (
              <option
                key={value}
                value={value}
              />
            ))}
          </datalist>
        </label>
      ))}
    </section>
  )
}
