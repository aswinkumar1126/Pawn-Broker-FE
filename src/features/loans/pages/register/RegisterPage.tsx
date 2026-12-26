import { gridBridges } from '@/features/grid/api/views'
import { filterText } from '@/features/report-export/content/model'
import { gridExports } from '@/features/grid/content/exports'
import { ExportButton } from '@/features/report-export/components/ExportButton'
import { loanSource } from './content/export'
import { SavedViews } from './components/SavedViews'
import { destinations, type Destination } from '@/components/app-shell/navigation'
import { useMemo, useRef, useState } from 'react'
import { TabContext } from '@/features/workspace/hooks/tab-context'
import { useContext } from 'react'
import { Link } from '@tanstack/react-router'
import { LoanReport } from './components/LoanReport'
import { Button } from '@/components/ui/button'
import type { Loan } from '@/app/demo'
import type { GridApi } from 'ag-grid-community'
import { Plus, Table2, ListTree } from 'lucide-react'
import { useWorkspace } from '@/app/workspace'
import { Card } from '@/components/ui/card'
import { FilterToolbar } from '@/components/ui/filter-toolbar'
import { PageHeader } from '@/components/ui/page-header'
import { LoanList } from '@/components/business/loan-list'

export function RegisterPage() {
  const path: string = useContext(TabContext) ?? '/loans'
  const branch = useWorkspace((state) => state.branch)
  const grid = useRef<GridApi<Loan> | null>(null)
  const [report, setReport] = useState(false)
  const [visible, setVisible] = useState<Loan[]>([])
  const [query, setQuery] = useState('')
  const status = {
    '/loans/pending': 'Pending',
    '/loans/overdue': 'Overdue',
    '/loans/active': 'Active',
  }[path]
  const title = destinations[path as Destination]
  const rows = useMemo(
    () =>
      branch.loans.filter((loan) => {
        if (status && loan.status !== status) return false
        return [
          loan.reference,
          loan.customer.label,
          loan.packet,
          loan.status,
          loan.item,
        ].some((text) => text.toLowerCase().includes(query.trim().toLowerCase()))
      }),
    [branch, query, status],
  )
  return (
    <main>
      <PageHeader
        title={title}
        description={branch.name + ' Branch · Sample records'}
        actions={
          <Link
            className="new-loan"
            to="/loans/new"
          >
            <Plus size={17} />
            New gold loan
          </Link>
        }
      />
      <Card className="overflow-hidden p-0">
        <div className="px-5 pt-5">
          <SavedViews
            key={branch.name + path}
            scope={branch.name + path}
            grid={grid}
            query={query}
            report={report}
            apply={(view) => {
              setQuery(view.query)
              setReport(view.report)
            }}
          />
          <FilterToolbar
            placeholder="Search loans, customers or packets"
            query={query}
            onSearch={setQuery}
          >
            <span className="text-muted-foreground">
              {visible.length} {visible.length === 1 ? 'result' : 'results'}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery('')
                grid.current?.setFilterModel(null)
                if (grid.current) gridBridges.get(grid.current)?.clear()
              }}
            >
              Clear filters
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setReport(!report)}
            >
              {report ? (
                <>
                  <Table2 size={16} />
                  Grid view
                </>
              ) : (
                <>
                  <ListTree size={16} />
                  Report view
                </>
              )}
            </Button>
            <ExportButton
              choices={() => {
                const current = grid.current
                return current && !current.isDestroyed()
                  ? (gridExports.get(current)?.() ?? [])
                  : []
              }}
              filters={() => filterText(grid.current, query, status)}
              disabled={!visible.length}
              source={() => loanSource(visible, title, report)}
            />
          </FilterToolbar>
        </div>
        <div className="px-4 pb-4">
          <div hidden={report}>
            <LoanList
              key={branch.name + path}
              view="register"
              query={query}
              loans={rows}
              onReady={(api) => {
                grid.current = api
              }}
              onRowsChange={(next) =>
                setVisible((previous) =>
                  previous.length === next.length &&
                  previous.every((row, index) => row === next[index])
                    ? previous
                    : next,
                )
              }
            />
          </div>
          {report && <LoanReport loans={visible} />}
        </div>
      </Card>
    </main>
  )
}
