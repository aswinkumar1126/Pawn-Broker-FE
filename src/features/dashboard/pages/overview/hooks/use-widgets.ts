import { useState } from 'react'
import { usePreference } from '@/app/use-preference'
import { useTheme } from '@/theme/use-theme'
import { librarySchema, type Layout } from '../types'
import { initialLibrary, storageKey } from '../api/layouts'
import { createLayout, standard, visibleItems } from '../content/layout'

export function useWidgets() {
  const options = useTheme((s) => s.options)
  const [initial] = useState(initialLibrary)
  const [library, save] = usePreference(
    storageKey,
    initial,
    (v) => librarySchema.safeParse(v).success,
  )
  const active = library.layouts.find((l) => l.name === library.active)!
  const enabled = options.dashboardBuilder
  const [standardPeriod, changePeriod] = useState(6)
  const layout = enabled
    ? active
    : {
        ...createLayout('Branch overview', standard),
        months: standardPeriod,
        compare: false,
      }
  function replace(next: Layout) {
    if (!enabled) return
    save({
      active: next.name,
      layouts: library.layouts.map((l) => (l === active ? next : l)),
    })
  }
  function patch(values: Partial<Layout>) {
    if (!enabled && values.months) changePeriod(values.months)
    replace({ ...active, ...values })
  }
  function add(next: Layout) {
    save({ active: next.name, layouts: [...library.layouts, next] })
  }
  function remove() {
    const layouts = library.layouts.filter((l) => l !== active)
    if (layouts.length) save({ active: layouts[0].name, layouts })
  }
  function switchTo(name: string) {
    save({ ...library, active: name })
  }
  return {
    options,
    enabled,
    library,
    layout,
    items: visibleItems(layout, options),
    replace,
    patch,
    add,
    remove,
    switchTo,
  }
}
export type Builder = ReturnType<typeof useWidgets>
