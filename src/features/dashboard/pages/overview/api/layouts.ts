import { storagePrefix } from '@/app/storage'
import { operator } from '@/app/demo'
import { widgetList, type Library } from '../types'
import { createLayout } from '../content/layout'

export const storageKey = 'dashboards.v1.' + operator.name
export function initialLibrary(): Library {
  const active = 'Branch overview'
  let layout = createLayout(active)
  try {
    const old = widgetList.safeParse(
      JSON.parse(localStorage.getItem(storagePrefix + 'widgets') ?? 'null'),
    )
    if (old.success) layout = createLayout(active, old.data)
  } catch {
    /* Fall back to the starter dashboard. */
  }
  return { active, layouts: [layout] }
}
