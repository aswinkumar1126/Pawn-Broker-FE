import { useId, useState } from 'react'
import type { ColorField } from '../types'

type Props = {
  hint: string
  field: ColorField
  value: string
  onChange: (value: string) => void
}

export function ColorEditor({ field, value, onChange, hint }: Props) {
  const id = useId()
  const [draft, setDraft] = useState<string>()
  const invalid = draft !== undefined && !/^#?[a-f0-9]{6}$/i.test(draft)

  function edit(text: string) {
    setDraft(text)
    if (/^#?[a-f0-9]{6}$/i.test(text)) onChange('#' + text.replace('#', ''))
  }

  return (
    <div className="color-row">
      <label htmlFor={id}>{field.label}</label>
      <div className="color-control">
        <input
          type="color"
          aria-label={field.label + ' color picker'}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <input
          id={id}
          aria-invalid={invalid}
          aria-describedby={hint}
          value={draft ?? value.toUpperCase()}
          spellCheck={false}
          onFocus={(event) => event.target.select()}
          onChange={(event) => edit(event.target.value)}
          onBlur={() => setDraft(undefined)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === 'Escape')
              event.currentTarget.blur()
          }}
        />
      </div>
    </div>
  )
}
