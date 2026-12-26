import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { MobileStatusBadge, type MobileStatus } from './mobile-status'
import { cn } from '@/lib/utils'
import { KycStatusBadge } from './finance'
import {
  SearchableSelect,
  type Choice,
  type ComboActions,
} from '@/components/form/searchable-select'

export type Customer = Choice & {
  kyc: 'Verified' | 'Pending' | 'Rejected'
  phone: string
  mobileStatus?: MobileStatus
}
export function CustomerCard({ customer }: { customer: Customer }) {
  const format = useDisplay()
  const initials = format
    .customer(customer.label)
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
  return (
    <div className="flex w-full items-start gap-3">
      <span
        className={cn(
          'grid size-11 place-items-center rounded-full bg-accent',
          'font-semibold text-accent-foreground',
        )}
      >
        {initials}
      </span>
      <div className="min-w-0 flex-1 basis-32">
        <strong className="block truncate">{format.customer(customer.label)}</strong>
        <span className="text-xs text-muted-foreground">
          {customer.id} · {format.phone(customer.phone)}
        </span>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <KycStatusBadge status={customer.kyc} />
          <MobileStatusBadge status={customer.mobileStatus} />
        </div>
      </div>
    </div>
  )
}

type SearchProps = ComboActions & {
  customers: Customer[]
  value: Customer | null
  onChange: (customer: Customer | null) => void
  error?: string
}
export function CustomerSearch({ customers, ...props }: SearchProps) {
  const format = useDisplay()
  function display(customer: Customer) {
    return {
      ...customer,
      label: format.customer(customer.label),
      detail: customer.id + ' / ' + format.phone(customer.phone),
    }
  }
  return (
    <SearchableSelect
      {...props}
      label="Customer"
      value={props.value ? display(props.value) : null}
      options={customers.map(display)}
      onChange={(item) =>
        props.onChange(customers.find((customer) => customer.id === item?.id) ?? null)
      }
      placeholder="Name, ID or phone"
    />
  )
}
