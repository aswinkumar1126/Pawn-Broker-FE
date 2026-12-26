import type { Details } from '../types'

export const detailLabels: Record<keyof Details, string> = {
  label: 'Customer name',
  phone: 'Mobile number',
  email: 'Email',
  address: 'Address',
  occupation: 'Occupation',
}
const keys = Object.keys(detailLabels) as (keyof Details)[]

export function detailErrors(values: Details, before: Details) {
  const errors: Partial<Record<keyof Details, string>> = {}
  if (values.label.trim().length < 2) errors.label = 'Enter the customer name.'
  // Sample numbers are masked, so an unchanged number is accepted as it is.
  if (values.phone !== before.phone && !/^[6-9]\d{9}$/.test(values.phone.trim()))
    errors.phone = 'Enter a 10 digit mobile number.'
  if (values.email.trim() && !/^\S+@\S+\.\S+$/.test(values.email.trim()))
    errors.email = 'Enter a valid email address.'
  if (!values.address.trim()) errors.address = 'Enter the address.'
  return errors
}
export function detailChanges(before: Details, after: Details) {
  return keys.flatMap((key) =>
    before[key] === after[key].trim()
      ? []
      : [
          {
            label: detailLabels[key],
            before: before[key] || 'Empty',
            after: after[key].trim() || 'Empty',
          },
        ],
  )
}
