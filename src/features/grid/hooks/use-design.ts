import { useEffect, useMemo, useState } from 'react'
import type { ColDef, GridApi } from 'ag-grid-community'
import { toast } from 'sonner'
import type { Design, Field, GridBridge, GridOptions, Review, ViewState } from '../types'
import {
  defaultDesign,
  calculate,
  describe,
  readPath,
  validGroup,
} from '../content/engine'
import { gridBridges, parseView } from '../api/views'
import { emptyGroup, noteId, reviewId } from '../constants/options'

function available(design: Design, base: Field[]) {
  const permitted = (id: string) => base.some((field) => field.id === id && field.numeric)
  const formulas = design.formulas.filter(
    (f) => permitted(f.left) && (!f.right || permitted(f.right)),
  )
  const fields = [
    ...base,
    ...formulas.map((f) => ({ id: f.id, label: f.label, numeric: true })),
  ]
  const allowed = (id: string) => fields.some((f) => f.id === id)
  return {
    fields,
    design: {
      formulas,
      filter: validGroup(design.filter, fields) ? design.filter : emptyGroup,
      highlights: design.highlights.filter(
        (h) => allowed(h.when.field) && (h.target === '*' || allowed(h.target)),
      ),
    },
  }
}
export function useDesign<T>(
  api: GridApi<T> | undefined,
  defs: ColDef<T>[],
  options: GridOptions<T>,
  reviews: Map<string, Review>,
) {
  const [state, set] = useState<Design>(defaultDesign)
  const [pending, restore] = useState<ViewState>()
  const { allowColumn, keyOf } = options
  const base = useMemo(() => {
    const fields: Field[] = defs.map((d) => {
      const id = String(d.colId ?? d.field)
      return {
        id,
        label: d.headerName ?? id.charAt(0).toUpperCase() + id.slice(1),
        numeric: d.type === 'numericColumn',
      }
    })
    fields.push(
      { id: reviewId, label: 'Review', numeric: false },
      { id: noteId, label: 'Review note', numeric: false },
    )
    return fields.filter((f) => allowColumn?.(f.id) ?? true)
  }, [defs, allowColumn])
  const { design, fields } = useMemo(() => available(state, base), [base, state])
  const read = useMemo(
    () =>
      (row: T) =>
      (id: string): unknown => {
        const raw = (key: string) => {
          if (key === reviewId) return reviews.get(keyOf(row))?.state ?? 'Pending'
          if (key === noteId) return reviews.get(keyOf(row))?.note ?? ''
          return base.some((f) => f.id === key) ? readPath(row, key) : undefined
        }
        const formula = design.formulas.find((f) => f.id === id)
        return formula ? calculate(formula, raw) : raw(id)
      },
    [reviews, base, keyOf, design],
  )
  const bridge = useMemo<GridBridge | undefined>(
    () =>
      api
        ? {
            capture: () => ({
              design,
              columns: api.getColumnState(),
              filters: api.getFilterModel(),
            }),
            restore: (view) => {
              const valid = parseView(view)
              if (!valid) {
                toast.error('This saved view is invalid.')
                return
              }
              set(valid.design)
              restore(valid)
            },
            clear: () => set((prev) => ({ ...prev, filter: emptyGroup })),
            summary: () => describe(design.filter, fields),
          }
        : undefined,
    [api, design, fields],
  )
  useEffect(() => {
    if (!api || !bridge) return
    gridBridges.set(api, bridge)
    return () => {
      gridBridges.delete(api)
    }
  }, [api, bridge])
  useEffect(() => {
    if (!api || !pending) return
    const frame = requestAnimationFrame(() => {
      if (api.isDestroyed()) return
      const allowed = (key: string) => fields.some((f) => f.id === key)
      const columns = pending.columns.filter((c) => allowed(c.colId))
      const fixed = api.getColumnState().filter((c) => !allowed(c.colId))
      if (columns.length && !columns.some((c) => !c.hide)) columns[0].hide = false
      api.applyColumnState({ state: [...fixed, ...columns], applyOrder: true })
      api.setFilterModel(
        Object.fromEntries(
          Object.entries(pending.filters).filter(([key]) => allowed(key)),
        ),
      )
      api.paginationGoToFirstPage()
      restore(undefined)
    })
    return () => cancelAnimationFrame(frame)
  }, [api, pending, fields])
  return { fields, design, set, read, bridge }
}
