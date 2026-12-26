import { useEffect, useRef, useState, type MouseEvent, type KeyboardEvent } from 'react'
import type { GridApi } from 'ag-grid-community'
import type { Range, Point, Field } from '../types'
import { copyCells, tableSlice } from '../content/selection'

function point(target: EventTarget): Point | undefined {
  if (
    !(target instanceof Element) ||
    target.closest('input,textarea,button,.ag-cell-inline-editing,.grid-detail')
  )
    return
  const cell = target.closest('[col-id]')
  const column = cell?.getAttribute('col-id')
  const index = cell?.closest('[row-index]')?.getAttribute('row-index')
  if (column && index != null) return { row: Number(index), column }
}
export function useRange<T>(api: GridApi<T> | undefined, fields: Field[]) {
  const [range, set] = useState<Range>()
  const [mode, toggle] = useState(false)
  const dragging = useRef(false)
  const suppress = useRef(false)
  useEffect(() => {
    function end() {
      dragging.current = false
    }
    window.addEventListener('mouseup', end)
    window.addEventListener('blur', end)
    return () => {
      window.removeEventListener('mouseup', end)
      window.removeEventListener('blur', end)
    }
  }, [])
  const slice =
    range && api && !api.isDestroyed() ? tableSlice(api, fields, range) : undefined
  function reset() {
    set(undefined)
    dragging.current = false
  }
  function select(start: Point, end: Point) {
    set({ start, end })
    suppress.current = true
  }
  function mouseDown(e: MouseEvent) {
    suppress.current = false
    const cell = point(e.target)
    if (e.button !== 0 || !cell || !fields.some((f) => f.id === cell.column)) return
    dragging.current = true
    set({ start: e.shiftKey && range ? range.start : cell, end: cell })
    suppress.current = mode || e.shiftKey
  }
  function mouseOver(e: MouseEvent) {
    if (!dragging.current || !range || !e.buttons) return
    const cell = point(e.target)
    if (
      cell &&
      fields.some((f) => f.id === cell.column) &&
      (cell.row !== range.end.row || cell.column !== range.end.column)
    )
      select(range.start, cell)
  }
  function keyDown(e: KeyboardEvent) {
    if (!api) return
    const cell = point(e.target)
    if (!cell || !fields.some((f) => f.id === cell.column)) return
    if (e.key === 'Escape') {
      reset()
      toggle(false)
      return
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
      e.preventDefault()
      e.stopPropagation()
      void copyCells(api, slice ?? tableSlice(api, fields, { start: cell, end: cell }))
      return
    }
    if (!e.shiftKey || !e.key.startsWith('Arrow')) {
      if (e.key.startsWith('Arrow')) reset()
      return
    }
    e.preventDefault()
    e.stopPropagation()
    const columns = api
      .getAllDisplayedColumns()
      .map((c) => c.getColId())
      .filter((id) => fields.some((f) => f.id === id))
    const end = range?.end ?? cell
    const index =
      columns.indexOf(end.column) +
      (e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0)
    const row = end.row + (e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0)
    const page = api.getGridOption('pagination')
    const first = page ? api.paginationGetCurrentPage() * api.paginationGetPageSize() : 0
    if (
      row < first ||
      (page && row >= first + api.paginationGetPageSize()) ||
      !columns[index] ||
      !api.getDisplayedRowAtIndex(row)
    )
      return
    select(range?.start ?? cell, { column: columns[index], row })
    api.ensureIndexVisible(row)
    api.ensureColumnVisible(columns[index])
  }
  return {
    range,
    mode,
    toggle,
    reset,
    slice,
    suppress,
    handlers: {
      onMouseDownCapture: mouseDown,
      onMouseOverCapture: mouseOver,
      onKeyDownCapture: keyDown,
    },
  }
}
