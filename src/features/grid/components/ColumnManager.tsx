import { useState } from 'react'
import { ArrowDown, ArrowUp, GripVertical, Pin, RotateCcw } from 'lucide-react'
import type { GridApi } from 'ag-grid-community'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/overlay'
import { Input, Select } from '@/components/ui/input'
import type { Field } from '../types'

export function ColumnManager<T>({
  api,
  fields,
  close,
}: {
  api: GridApi<T>
  fields: Field[]
  close: () => void
}) {
  const [rows, set] = useState(() =>
    api.getColumnState().filter((c) => fields.some((f) => f.id === c.colId)),
  )
  const [drag, setDrag] = useState('')
  const [query, search] = useState('')
  const visible = rows.filter((c) => !c.hide).length
  function move(from: number, to: number) {
    if (from === to || from < 0 || to < 0 || to >= rows.length) return
    const next = [...rows]
    const target = next[to]
    const [source] = next.splice(from, 1)
    next.splice(to, 0, { ...source, pinned: target.pinned })
    set(next)
  }
  return (
    <Modal
      open
      onOpenChange={close}
      title="Manage columns"
      description="Drag to reorder or use the arrows. Freeze columns on either side to keep them in view."
    >
      <Input
        type="search"
        aria-label="Find a column"
        placeholder="Find a column…"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      <div className="column-list">
        {rows.map((row, index) => {
          const field = fields.find((f) => f.id === row.colId)
          if (!field || !field.label.toLowerCase().includes(query.trim().toLowerCase()))
            return null
          const patch = (changes: Partial<typeof row>) =>
            set(rows.map((r) => (r === row ? { ...r, ...changes } : r)))
          return (
            <div
              key={row.colId}
              draggable
              onDragStart={(e) => {
                setDrag(row.colId)
                e.dataTransfer.setData('text/plain', row.colId)
              }}
              onDragEnd={() => setDrag('')}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                move(
                  rows.findIndex((r) => r.colId === drag),
                  index,
                )
                setDrag('')
              }}
            >
              <GripVertical
                className="cursor-grab text-muted-foreground"
                size={15}
              />
              <label>
                <input
                  type="checkbox"
                  checked={!row.hide}
                  disabled={visible === 1 && !row.hide}
                  onChange={() => patch({ hide: !row.hide })}
                />
                {field.label}
              </label>
              <button
                className="grid-icon"
                aria-label={'Move ' + field.label + ' up'}
                disabled={!index}
                onClick={() => move(index, index - 1)}
              >
                <ArrowUp size={14} />
              </button>
              <button
                className="grid-icon"
                aria-label={'Move ' + field.label + ' down'}
                disabled={index === rows.length - 1}
                onClick={() => move(index, index + 1)}
              >
                <ArrowDown size={14} />
              </button>
              {row.pinned && <Pin size={12} />}
              <Select
                aria-label={'Pin ' + field.label}
                value={String(row.pinned || '')}
                onChange={(e) =>
                  patch({
                    pinned:
                      e.target.value === 'left'
                        ? 'left'
                        : e.target.value === 'right'
                          ? 'right'
                          : null,
                  })
                }
              >
                <option value="">Free</option>
                <option value="left">Left</option>
                <option value="right">Right</option>
              </Select>
            </div>
          )
        })}
      </div>
      <div className="tools-line justify-between">
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            api.resetColumnState()
            close()
          }}
        >
          <RotateCcw size={14} />
          Reset columns
        </Button>
        <Button
          size="sm"
          onClick={() => {
            const fixed = api
              .getColumnState()
              .filter((c) => !fields.some((f) => f.id === c.colId))
            api.applyColumnState({ state: [...fixed, ...rows], applyOrder: true })
            close()
          }}
        >
          Apply columns
        </Button>
      </div>
    </Modal>
  )
}
