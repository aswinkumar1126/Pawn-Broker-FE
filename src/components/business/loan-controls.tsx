import { Gem, Wallet } from 'lucide-react'
import type { ComponentProps } from 'react'
import { SelectField, TextField } from '@/components/form/fields'
import {
  SearchableSelect,
  type Choice,
  type SelectProps,
} from '@/components/form/searchable-select'

type Options = Omit<ComponentProps<typeof SelectField>, 'label'> & { label?: string }

export function PuritySelector(props: Options) {
  return (
    <SelectField
      label="Purity"
      icon={<Gem size={16} />}
      {...props}
    />
  )
}
export function PaymentModeSelector(props: Options) {
  return (
    <SelectField
      label="Payment mode"
      icon={<Wallet size={16} />}
      {...props}
    />
  )
}
export function BranchSelector<T extends Choice>(
  props: Omit<Extract<SelectProps<T>, { multiple?: false }>, 'label'>,
) {
  return (
    <SearchableSelect
      label="Branch"
      {...props}
    />
  )
}
export function EmployeeSelector<T extends Choice>(props: SelectProps<T>) {
  return <SearchableSelect {...props} />
}

export function LoanNumberInput(
  props: Omit<ComponentProps<typeof TextField>, 'label'> & { label?: string },
) {
  return (
    <TextField
      label="Loan number"
      placeholder="GL-2048"
      autoCapitalize="characters"
      autoComplete="off"
      pattern="[Gg][Ll]-[0-9]+"
      maxLength={18}
      className="font-mono uppercase tracking-wide"
      {...props}
    />
  )
}
