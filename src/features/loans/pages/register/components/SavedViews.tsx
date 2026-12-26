import { gridBridges } from '@/features/grid/api/views'
import type { ViewState } from '@/features/grid/types'
import { useState, type RefObject } from 'react'
import { BookmarkPlus, X } from 'lucide-react'
import type { FilterModel, GridApi, ColumnState } from 'ag-grid-community'
import { usePreference } from '@/app/use-preference'
import type { Loan } from '@/app/demo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/overlay'

type View = {
  advanced?: ViewState
  name: string
  query: string
  report: boolean
  filters: FilterModel
  sort: ColumnState[]
}
type Props = {
  scope: string
  grid: RefObject<GridApi<Loan> | null>
  query: string
  report: boolean
  apply: (view: View) => void
}

export function SavedViews({ scope, grid, query, report, apply }: Props) {
  const [views, save] = usePreference<View[]>(
    'views.' + scope,
    [],
    (items) =>
      Array.isArray(items) &&
      items.every(
        (item) =>
          item &&
          typeof item.name === 'string' &&
          typeof item.query === 'string' &&
          typeof item.report === 'boolean' &&
          item.filters &&
          Array.isArray(item.sort),
      ),
    true,
  )
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const duplicate = views.some(
    (view) => view.name.toLowerCase() === name.trim().toLowerCase(),
  )
  function restore(view: View) {
    apply(view)
    if (view.advanced && grid.current && gridBridges.has(grid.current)) {
      gridBridges.get(grid.current)?.restore(view.advanced)
      return
    }
    grid.current?.setFilterModel(view.filters)
    grid.current?.applyColumnState({ state: view.sort, defaultState: { sort: null } })
    grid.current?.paginationGoToFirstPage()
  }
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <Button
        size="sm"
        variant="ghost"
        onClick={() => setOpen(true)}
      >
        <BookmarkPlus size={15} />
        Save view
      </Button>
      {views.map((view) => (
        <div
          key={view.name}
          className="flex items-center rounded-full bg-accent text-xs font-semibold text-accent-foreground"
        >
          <button
            className="max-w-40 truncate py-2 pl-3"
            onClick={() => restore(view)}
          >
            {view.name}
          </button>
          <button
            className="p-2"
            aria-label={'Remove view ' + view.name}
            onClick={() => save(views.filter((other) => other !== view))}
          >
            <X size={14} />
          </button>
        </div>
      ))}
      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Save register view"
        description="Keep search, filters, column layout, formatting, calculations and report mode for this branch in this browser tab."
      >
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            const api = grid.current
            if (!api || duplicate || !name.trim()) return
            const sort = api
              .getColumnState()
              .filter((column) => column.sort)
              .map(({ colId, sort, sortIndex }) => ({ colId, sort, sortIndex }))
            save([
              ...views,
              {
                advanced: gridBridges.get(api)?.capture(),
                name: name.trim(),
                query,
                report,
                sort,
                filters: api.getFilterModel(),
              },
            ])
            setName('')
            setOpen(false)
          }}
        >
          <Input
            aria-label="View name"
            placeholder="View name"
            maxLength={48}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          {duplicate && <p role="alert">Choose another view name.</p>}
          <Button
            type="submit"
            disabled={duplicate || !name.trim()}
          >
            Save register view
          </Button>
        </form>
      </Modal>
    </div>
  )
}
