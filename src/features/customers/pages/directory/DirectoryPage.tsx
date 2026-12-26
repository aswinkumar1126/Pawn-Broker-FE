import { customersSource } from './content/export'
import { gridExports } from '@/features/grid/content/exports'
import { ExportButton } from '@/features/report-export/components/ExportButton'
import { filteredRows, filterText } from '@/features/report-export/content/model'
import { useRef } from 'react'
import type { Loan } from '@/app/demo'
import type { GridApi } from 'ag-grid-community'
import { LoanList } from '@/components/business/loan-list'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { useWorkspace } from '@/app/workspace'
import { CustomerCard } from '@/components/business/customer'
import { PageHeader } from '@/components/ui/page-header'
import { FilterToolbar } from '@/components/ui/filter-toolbar'
import { DataState } from '@/components/ui/data-state'
import { ArrowUpRight, UserRound } from 'lucide-react'
import { CustomerLink } from '@/features/customers/pages/profile/components/CustomerLink'
import { CustomerShelf } from '@/features/customers/pages/profile/components/CustomerShelf'
import { useCustomerLoans } from '@/features/customers/pages/profile/hooks/use-customer-list'

export function DirectoryPage() {
  const { branch, inspect } = useWorkspace()
  const api = useRef<GridApi<Loan> | null>(null)
  const [grid, setGrid] = useState(true)
  const [query, setQuery] = useState('')
  const rows = useCustomerLoans().filter(({ customer }) =>
    [customer.label, customer.id, customer.phone].some((text) =>
      text.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  )
  return (
    <main>
      <PageHeader
        title="Customers"
        description={branch.name + ' Branch · Sample directory'}
      />
      <CustomerShelf />
      <FilterToolbar
        placeholder="Search by name, customer ID or phone ending"
        query={query}
        onSearch={setQuery}
      >
        <Button
          variant="outline"
          onClick={() => setGrid(!grid)}
        >
          {grid ? 'Card view' : 'Grid view'}
        </Button>
        <ExportButton
          choices={() => {
            const current = grid ? api.current : null
            return current && !current.isDestroyed()
              ? (gridExports.get(current)?.() ?? [])
              : []
          }}
          filters={() => filterText(grid ? api.current : null, query)}
          source={() => customersSource(grid ? filteredRows(api.current) : rows)}
        />
      </FilterToolbar>
      {grid ? (
        <LoanList
          key={branch.name}
          onReady={(value) => {
            api.current = value
          }}
          view="customers"
          query={query}
          onSearch={setQuery}
          loans={rows}
        />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {rows.map((loan) => (
              <article
                key={loan.reference}
                className="rounded-xl border border-border bg-card p-5"
              >
                <CustomerCard customer={loan.customer} />
                <CustomerLink
                  id={loan.customer.id}
                  className="mt-3 flex items-center gap-2 text-sm font-semibold text-brand-ink hover:underline"
                >
                  <UserRound size={15} />
                  Open customer profile
                </CustomerLink>
                <button
                  className="mt-4 flex w-full items-center gap-2 border-t border-border pt-3 text-brand-ink"
                  onClick={() => inspect(loan)}
                >
                  View loan {loan.reference}
                  <ArrowUpRight size={15} />
                </button>
              </article>
            ))}
          </div>
          {!rows.length && (
            <DataState
              state="empty"
              message="No matching customers"
            />
          )}
        </>
      )}
    </main>
  )
}
