import './field-rows.css'
import { weightUnit } from '@/lib/weight'
import Decimal from 'decimal.js'
import {
  useId,
  useState,
  useLayoutEffect,
  useRef,
  useImperativeHandle,
  type ComponentProps,
  type ReactNode,
} from 'react'
import { Input, Select, Textarea } from '@/components/ui/input'
import { cn } from '@/lib/utils'

type FieldProps = {
  label: string
  hint?: string
  error?: string
  id?: string
  required?: boolean
}
type Attributes = { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }

export function Field({
  label,
  hint,
  error,
  id,
  required,
  children,
}: FieldProps & {
  children: (attributes: Attributes) => ReactNode
}) {
  const generated = useId()
  const controlId = id ?? generated
  const description = error || hint ? controlId + '-description' : undefined
  return (
    <div className="form-field grid min-w-0 content-start gap-1.5">
      <label
        className="text-sm font-medium"
        htmlFor={controlId}
      >
        {label}
        {required && (
          <span
            aria-hidden
            className="text-destructive"
          >
            {' '}
            *
          </span>
        )}
      </label>
      {children({
        id: controlId,
        'aria-invalid': !!error,
        'aria-describedby': description,
      })}
      {description && (
        <span
          id={description}
          role={error ? 'alert' : undefined}
          className={cn('text-2xs', error ? 'text-destructive' : 'text-muted-foreground')}
        >
          {error || hint}
        </span>
      )}
    </div>
  )
}

type TextProps = FieldProps &
  ComponentProps<'input'> & { unit?: string; trailing?: ReactNode }
export function TextField({
  label,
  hint,
  error,
  unit,
  trailing,
  className,
  ...props
}: TextProps) {
  const [lengthError, setLengthError] = useState('')
  return (
    <Field
      label={label}
      hint={hint}
      error={error || lengthError}
      id={props.id}
      required={props.required}
    >
      {(attrs) => (
        <div className="relative">
          <Input
            {...props}
            {...attrs}
            onChange={(event) => {
              if (lengthError) setLengthError('')
              props.onChange?.(event)
            }}
            onBlur={(event) => {
              if (event.target.validity.tooShort)
                setLengthError('Use at least ' + props.minLength + ' characters.')
              props.onBlur?.(event)
            }}
            className={cn(unit && 'pr-10 tabular-nums', className)}
          />
          {trailing}
          {unit && (
            <span
              aria-hidden
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
            >
              {unit}
            </span>
          )}
        </div>
      )}
    </Field>
  )
}

export function TextareaField({
  label,
  hint,
  error,
  ...props
}: FieldProps & ComponentProps<'textarea'>) {
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={props.required}
      id={props.id}
    >
      {(attrs) => (
        <Textarea
          {...props}
          {...attrs}
        />
      )}
    </Field>
  )
}

export function SelectField({
  label,
  hint,
  error,
  options,
  icon,
  ...props
}: FieldProps &
  ComponentProps<'select'> & {
    options: readonly (string | { value: string; label: string })[]
    icon?: ReactNode
  }) {
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      id={props.id}
      required={props.required}
    >
      {(attrs) => (
        <div className="relative">
          {icon && (
            <span
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-brand-ink"
            >
              {icon}
            </span>
          )}
          <Select
            {...props}
            {...attrs}
            className={cn(icon && 'pl-9', props.className)}
          >
            {options.map((option) =>
              typeof option === 'string' ? (
                <option key={option}>{option}</option>
              ) : (
                <option
                  key={option.value}
                  value={option.value}
                >
                  {option.label}
                </option>
              ),
            )}
          </Select>
        </div>
      )}
    </Field>
  )
}

export function PhoneInput(props: TextProps) {
  return (
    <TextField
      type="tel"
      autoComplete="tel"
      {...props}
    />
  )
}

export { DateField, DateRangePicker } from './date-field'

function numberError(
  raw: string,
  { min, max, maxLength, precision }: TextProps & { precision?: number },
) {
  if (!raw) return ''
  if (!/^-?[0-9]+([.][0-9]+)?$/.test(raw)) return 'Enter a valid number.'
  if (maxLength !== undefined && raw.length > maxLength)
    return 'Use at most ' + maxLength + ' characters.'
  if (precision !== undefined && (raw.split('.')[1]?.length ?? 0) > precision)
    return 'Use up to ' + precision + ' decimal places.'
  const number = new Decimal(raw)
  if (min !== undefined && number.lt(min)) return 'Minimum is ' + min + '.'
  if (max !== undefined && number.gt(max)) return 'Maximum is ' + max + '.'
  return ''
}

export function NumberField({
  precision,
  ref,
  onChange,
  onBlur,
  error,
  ...props
}: TextProps & { precision?: number }) {
  const [issue, setIssue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => inputRef.current!, [])
  useLayoutEffect(() => {
    const field = inputRef.current
    if (field) validate(field)
  })
  function validate(input: HTMLInputElement) {
    const message = numberError(input.value, { ...props, precision })
    input.setCustomValidity(message)
    return message
  }
  return (
    <TextField
      ref={inputRef}
      inputMode="decimal"
      {...props}
      type="text"
      error={error || issue}
      onChange={(event) => {
        validate(event.currentTarget)
        setIssue('')
        onChange?.(event)
      }}
      onBlur={(event) => {
        setIssue(validate(event.currentTarget))
        onBlur?.(event)
      }}
    />
  )
}

export function CurrencyInput(props: TextProps) {
  return (
    <NumberField
      min={0}
      precision={2}
      maxLength={18}
      unit="₹"
      {...props}
    />
  )
}
export function WeightInput(props: TextProps) {
  return (
    <NumberField
      min={0}
      precision={3}
      maxLength={14}
      unit={weightUnit}
      {...props}
    />
  )
}
export function PercentageInput(props: TextProps) {
  return (
    <NumberField
      min={0}
      unit="%"
      {...props}
    />
  )
}

export { WeightInput as GoldWeightInput, PercentageInput as InterestRateInput }
