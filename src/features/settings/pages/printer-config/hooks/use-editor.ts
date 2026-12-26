import { paginate } from '../content/pagination'
import { tableHeight } from '../content/table'
import { hidden } from '../content/visibility'
import { resolveLayout, moveItems, alignItems, type Alignment } from '../content/geometry'
import { useRef, useState, useMemo } from 'react'
import { toast } from 'sonner'
import type { Branch } from '@/app/demo'
import { readProfile, saveProfile } from '../api/profiles'
import { fit, newLayer, starter } from '../content/templates'
import type { Profile, Layer, Layout, Kind, Fields, Group } from '../types'

export function useEditor(branch: Branch, kind: Kind, fields: Fields) {
  const [initial] = useState(() => {
    try {
      return readProfile(branch, kind)
    } catch {
      return null
    }
  })
  const [saved, setSaved] = useState(() => initial ?? starter(kind))
  const [profile, setProfile] = useState(saved)
  const [past, setPast] = useState<Profile[]>([])
  const [future, setFuture] = useState<Profile[]>([])
  const [ids, setIds] = useState<string[]>([])
  function select(id: string, extend = false) {
    if (!extend) {
      setIds(id ? [id] : [])
      return
    }
    setIds((list) => (list.includes(id) ? list.filter((i) => i !== id) : [...list, id]))
  }

  const page = useMemo(
    () => resolveLayout(profile.layout, fields),
    [profile.layout, fields],
  )
  const sheets = useMemo(() => paginate(page), [page])
  const groups = page.groups ?? []
  function selectGroup(id: string) {
    setIds(page.layers.filter((item) => item.groupId === id).map((item) => item.id))
  }
  const selected = page.layers.filter((item) => ids.includes(item.id))
  const current = selected.length === 1 ? selected[0] : undefined
  const movable = selected.filter((item) => !item.locked && !hidden(item))
  const editable = selected.filter((item) => !item.locked)
  function move(dx: number, dy: number) {
    if (movable.length) layout(moveItems(page, movable, dx, dy))
  }
  function align(mode: Alignment) {
    if (movable.length > 1) layout(alignItems(page, movable, mode))
  }

  const selectedGroup = groups.find(
    (group) =>
      selected.length > 0 &&
      selected.every((layer) => layer.groupId === group.id) &&
      page.layers.filter((layer) => layer.groupId === group.id).length ===
        selected.length,
  )
  function createGroup() {
    if (selected.length < 2 || selected.some((layer) => layer.groupId || layer.locked))
      return
    const group = { id: crypto.randomUUID(), name: 'Group ' + (groups.length + 1) }
    layout({
      ...page,
      groups: [...groups, group],
      layers: page.layers.map((item) =>
        selected.includes(item) ? { ...item, groupId: group.id } : item,
      ),
    })
  }
  function updateGroup(group: Group) {
    layout({ ...page, groups: groups.map((g) => (g.id === group.id ? group : g)) })
  }
  function ungroup(group: Group) {
    layout({
      ...page,
      groups: groups.filter((g) => g.id !== group.id),
      layers: page.layers.map((layer) =>
        layer.groupId === group.id ? { ...layer, groupId: undefined } : layer,
      ),
    })
  }
  // Keep the saved layout independent of preview-only visibility and positions.
  function design(next: Layout) {
    const used = new Set(next.layers.map((item) => item.groupId))
    return resolveLayout({
      ...next,
      groups: next.groups?.filter((g) => used.has(g.id)),
      layers: next.layers.map((item) => ({
        ...item,
        h: item.type === 'Dynamic table' ? tableHeight(item, 1) : item.h,
        excluded: undefined,
        range: undefined,
      })),
    })
  }
  const dirty = profile !== saved
  // Use the focus session's initial layout for every keystroke. This avoids
  // cumulative resizing and keeps intermediate digits out of the undo stack.
  const numeric = useRef<{
    id: symbol
    start: Profile
    past: Profile[]
    future: Profile[]
  } | null>(null)
  function editNumber(id: symbol, update: (base: Layout) => Layout) {
    if (numeric.current?.id !== id) numeric.current = { id, start: profile, past, future }
    const session = numeric.current
    const base = resolveLayout(session.start.layout, fields)
    const next = update(base)
    if (next === base) {
      cancelNumber(id)
      return
    }
    setPast([...session.past.slice(-59), session.start])
    setFuture([])
    setProfile({ ...session.start, layout: design(next) })
  }
  function cancelNumber(id: symbol) {
    const session = numeric.current
    if (!session || session.id !== id) return
    setProfile(session.start)
    setPast(session.past)
    setFuture(session.future)
    numeric.current = null
  }
  function commit(next: Profile) {
    setPast([...past.slice(-59), profile])
    setFuture([])
    setProfile(next)
  }
  function layout(next: Layout) {
    commit({ ...profile, layout: design(next) })
  }
  function layers(items: Layer[]) {
    layout({ ...page, layers: items })
  }
  function patch(changes: Partial<Layer>) {
    if (!current) return
    layers(
      page.layers.map((item) =>
        item === current ? fit({ ...item, ...changes }, page) : item,
      ),
    )
  }
  function add(type: Layer['type'], props: Partial<Layer> = {}) {
    if (page.layers.length >= 150) {
      toast.error('Template limit reached (150 elements).')
      return
    }
    const item = fit(newLayer(type, { y: Math.round(page.height / 2), ...props }), page)
    layers([...page.layers, item])
    select(item.id)
  }
  function duplicate() {
    if (!movable.length) return
    if (page.layers.length + movable.length > 150) {
      toast.error('Template limit reached (150 elements).')
      return
    }
    const keys = new Map(movable.map((item) => [item.id, crypto.randomUUID()]))
    const copyGroup =
      selectedGroup && movable.length === selected.length
        ? {
            ...selectedGroup,
            id: crypto.randomUUID(),
            name: selectedGroup.name.slice(0, 54) + ' copy',
          }
        : undefined
    const copies = movable.map((item) =>
      fit(
        {
          ...item,
          id: keys.get(item.id)!,
          groupId: copyGroup?.id,
          after: item.after ? keys.get(item.after) : undefined,
          x: item.x + 2,
          y: item.y + 3,
        },
        page,
      ),
    )
    layout({
      ...page,
      groups: copyGroup ? [...groups, copyGroup] : groups,
      layers: [...page.layers, ...copies],
    })
    setIds(copies.map((item) => item.id))
  }
  function remove() {
    if (!editable.length) return
    const removed = new Set(editable.map((item) => item.id))
    layers(
      page.layers
        .filter((item) => !removed.has(item.id))
        .map((item) =>
          item.after && removed.has(item.after)
            ? { ...item, after: undefined, gap: undefined }
            : item,
        ),
    )
    select('')
  }
  function hide(hidden: boolean) {
    layers(
      page.layers.map((item) => (editable.includes(item) ? { ...item, hidden } : item)),
    )
  }
  function order(by: number) {
    if (!current || current.locked) return
    const items = [...page.layers]
    const from = items.indexOf(current)
    const to = from + by
    if (!items[to]) return
    items.splice(from, 1)
    items.splice(to, 0, current)
    layers(items)
  }
  function undo() {
    if (!past.length) return
    setFuture([profile, ...future])
    setProfile(past[past.length - 1])
    setPast(past.slice(0, -1))
  }
  function redo() {
    if (!future.length) return
    setPast([...past, profile])
    setProfile(future[0])
    setFuture(future.slice(1))
  }
  function save() {
    if (!sheets.length) {
      toast.error(
        'Some elements extend below the paper. Adjust the spacing or paper height.',
      )
      return
    }
    if (!page.layers.some((item) => !hidden(item))) {
      toast.error('Add a visible element before saving.')
      return
    }
    try {
      saveProfile(branch, kind, profile)
      setSaved(profile)
      toast.success(kind + ' settings saved on this device')
    } catch {
      toast.error('Unable to save. Check the template and browser storage.')
    }
  }
  return {
    page,
    sheets,
    fields,
    kind,
    groups,
    selectedGroup,
    createGroup,
    selectGroup,
    updateGroup,
    ungroup,
    current,
    selected,
    movable,
    editable,
    setIds,
    move,
    align,
    duplicate,
    hide,
    select,
    profile,
    commit,
    editNumber,
    cancelNumber,
    layout,
    patch,
    add,
    remove,
    order,
    undo,
    redo,
    canUndo: !!past.length,
    canRedo: !!future.length,
    save,
    dirty,
    loadFailed: !initial,
  }
}
export type Editor = ReturnType<typeof useEditor>
