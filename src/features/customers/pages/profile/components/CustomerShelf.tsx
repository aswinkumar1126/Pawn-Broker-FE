import { useState } from 'react'
import { GitCompare, History, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { customerId } from '@/features/workspace/content/tabs'
import { useTabs } from '@/features/workspace/hooks/use-tabs'
import { useCustomerLoans } from '../hooks/use-customer-list'
import { useCustomers } from '../hooks/use-customers'
import { CompareDialog } from './CompareDialog'
import { CustomerLink } from './CustomerLink'
import './profile.css'

/** Favourite and recently visited customers above the directory. */
export function CustomerShelf() {
  const format = useDisplay()
  const customers = useCustomerLoans().map((loan) => loan.customer)
  const stars = useCustomers((s) => s.stars)
  const visited = useTabs((s) => s.recent)
  const [compare, open] = useState(false)
  const favourites = customers.filter((c) => stars.includes(c.id))
  const recent = visited
    .flatMap((id) => customers.filter((c) => customerId(c.id) === id))
    .slice(0, 5)
  return (
    <div className="c360-shelf">
      {favourites.length > 0 && <strong>Favourites</strong>}
      {favourites.map(({ id, label }) => (
        <CustomerLink
          key={id}
          id={id}
          label={'Favourite ' + format.customer(label) + ', ' + id}
        >
          <Star
            size={13}
            fill="currentColor"
          />
          {format.customer(label)}
        </CustomerLink>
      ))}
      {recent.length > 0 && <strong>Recently visited</strong>}
      {recent.map(({ id, label }) => (
        <CustomerLink
          key={id}
          id={id}
          label={'Recent ' + format.customer(label) + ', ' + id}
        >
          <History size={13} />
          {format.customer(label)}
        </CustomerLink>
      ))}
      {!favourites.length && !recent.length && (
        <span className="text-muted-foreground">
          Select a customer name to open the full profile.
        </span>
      )}
      <Button
        variant="outline"
        size="sm"
        onClick={() => open(true)}
      >
        <GitCompare size={15} />
        Compare customers
      </Button>
      {compare && (
        <CompareDialog
          first={[]}
          close={() => open(false)}
        />
      )}
    </div>
  )
}
