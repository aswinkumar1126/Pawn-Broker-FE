import { editDate } from './date-mask'
import { displayDate } from './date-format'
import { useState, useRef, useLayoutEffect, useImperativeHandle, type Ref } from 'react'
import { CalendarDays } from 'lucide-react'
import { isMatch } from 'date-fns'
import { TextField } from './fields'

type DateProps = {
  label: string
  value?: string
  onValueChange?: (iso: string) => void
  onBlur?: () => void
  ref?: Ref<HTMLInputElement>
  name?: string
  min?: string
  max?: string
  required?: boolean
  disabled?: boolean
  error?: string
}

function dateError(text: string, min?: string, max?: string) {
  if (!text) return
  if (!/^\d{2}-\d{2}-\d{4}$/.test(text) || !isMatch(text, 'dd-MM-yyyy'))
    return 'Enter a valid date in dd-mm-yyyy.'
  const iso = displayDate(text)
  if (min && iso < min) return 'Choose a date on or after ' + displayDate(min) + '.'
  if (max && iso > max) return 'Choose a date on or before ' + displayDate(max) + '.'
}

export function DateField({
  value,
  onValueChange,
  onBlur,
  error,
  name,
  min,
  max,
  disabled,
  ref,
  ...props
}: DateProps) {
  const [draft, setDraft] = useState(displayDate(value ?? ''))
  const [previous, setPrevious] = useState(value)
  const [touched, setTouched] = useState(false)
  const issue = dateError(draft, min, max)
  const input = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => input.current!, [])
  useLayoutEffect(() => {
    input.current?.setCustomValidity(issue ?? '')
  }, [issue])
  const iso = issue ? '' : displayDate(draft)
  if (previous !== value) {
    setPrevious(value)
    if (value !== iso) {
      setDraft(displayDate(value ?? ''))
      setTouched(false)
    }
  }
  function change(text: string) {
    setDraft(text)
    onValueChange?.(dateError(text, min, max) ? '' : displayDate(text))
  }
  return (
    <TextField
      ref={input}
      {...props}
      disabled={disabled}
      className="pr-12 tabular-nums"
      placeholder="dd-mm-yyyy"
      autoComplete="off"
      inputMode="numeric"
      value={draft}
      error={(touched || (draft && !draft.includes('_'))) && issue ? issue : error}
      onChange={(event) => {
        const field = event.currentTarget
        const { text, cursor } = editDate(
          draft,
          field.value,
          field.selectionStart ?? field.value.length,
          event.nativeEvent as InputEvent,
        )
        field.value = text
        field.setSelectionRange(cursor, cursor)
        change(text)
      }}
      onBlur={() => {
        setTouched(true)
        onBlur?.()
      }}
      data-date-input=""
      trailing={
        <label className="absolute right-1 top-1/2 -translate-y-1/2 grid size-8 place-items-center rounded-md text-brand-ink hover:bg-muted has-disabled:text-muted-foreground focus-within:ring-2 focus-within:ring-ring">
          <CalendarDays size={17} />
          <input
            type="date"
            aria-label={'Pick ' + props.label}
            name={name}
            disabled={disabled}
            value={iso}
            min={min}
            max={max}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
            onClick={(event) => event.currentTarget.showPicker?.()}
            onChange={(event) => {
              change(displayDate(event.target.value))
            }}
          />
        </label>
      }
    />
  )
}

export function DateRangePicker({ start, end }: { start: DateProps; end: DateProps }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <DateField
        {...start}
        max={[start.max, end.value].filter(Boolean).sort()[0]}
      />
      <DateField
        {...end}
        min={[end.min, start.value].filter(Boolean).sort().at(-1)}
      />
    </div>
  )
}
