import { useState, useId } from 'react'
import {
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  GripVertical,
  GitBranch,
  EyeOff,
  Columns3,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/choice'
import { Input, Select } from '@/components/ui/input'
import { Modal } from '@/components/ui/overlay'
import { passes } from '../content/conditions'
import { columnsFor, keysFor, sourceRows, tableData, tableRows } from '../content/table'
import type { Editor } from '../hooks/use-editor'
import type { Layer, TableColumn } from '../types'
import { RuleForm } from './VisibilityRules'

type Props = { item: Layer; editor: Editor }

export function TableEditor({ item, editor }: Props) {
  const [open, setOpen] = useState(false)
  const { data, columns } = tableData(item, editor.fields)
  return (
    <>
      <div className="text-xs leading-relaxed">
        <strong className="block truncate text-brand-ink">
          {item.source ?? 'Jewellery'}
        </strong>
        {data.length} rows · {columns.length} visible columns
        <div>
          {!data.length || !columns.length
            ? 'Collapsed for this sample'
            : item.h.toFixed(1) + ' mm high'}
        </div>
      </div>
      <Button
        size="sm"
        variant="outline"
        onClick={() => setOpen(true)}
      >
        <Columns3 size={15} />
        Edit columns
      </Button>
      {open && (
        <ColumnDialog
          item={item}
          editor={editor}
          close={() => setOpen(false)}
        />
      )}
    </>
  )
}

function ColumnDialog({ item, editor, close }: Props & { close: () => void }) {
  const { fields } = editor
  const list = useId()
  const sources = [
    'Jewellery',
    ...Object.keys(fields.tables).filter((key) => key !== 'Jewellery'),
  ]
  const [source, setSource] = useState(item.source ?? 'Jewellery')
  const [columns, setColumns] = useState<TableColumn[]>(
    () => item.columns ?? columnsFor(fields),
  )
  const [active, select] = useState(0)
  const [rules, setRules] = useState(false)
  const [drag, setDrag] = useState<number>()
  const [custom, setCustom] = useState(!sources.includes(source))
  const column = columns[active]
  const name = source.trim()
  const keys = keysFor(sourceRows(fields, name))
  const valid =
    name.length > 0 &&
    name.length <= 100 &&
    columns.every((c) => c.key.trim() && c.width > 0 && c.width <= 1000)
  const draft = {
    ...item,
    source: name,
    columns: columns.map((c) => ({ ...c, key: c.key.trim() })),
  }
  const model = tableData(draft, fields)
  const rows = tableRows(model, item.totals)
  const visible = columns.filter((c) => passes(c.rule, fields))
  const width = model.columns[visible.indexOf(column)]?.mm

  function update(change: Partial<TableColumn>) {
    setColumns(columns.map((c, i) => (i === active ? { ...c, ...change } : c)))
  }
  function move(from: number, to: number) {
    const next = [...columns]
    next.splice(to, 0, ...next.splice(from, 1))
    setColumns(next)
    select(to)
  }
  function add() {
    const key = keys.find((k) => !columns.some((c) => c.key === k)) ?? ''
    setColumns([
      ...columns,
      { key, heading: key || 'New column', width: 20, align: 'left' },
    ])
    select(columns.length)
  }
  function changeSource(value: string) {
    const manual = value === ''
    setCustom(manual)
    setSource(value)
    select(0)
    const detected = manual ? [] : columnsFor(fields, value)
    setColumns(
      detected.length
        ? detected
        : [{ key: '', heading: 'Description', width: 25, align: 'left' }],
    )
  }
  return (
    <Modal
      open
      wide
      title="Table columns"
      onOpenChange={(open) => {
        if (!open) close()
      }}
    >
      <div className="grid gap-5 text-sm">
        <div className="flex flex-wrap items-end gap-3">
          <label className="grid min-w-44 gap-1">
            Data source
            <Select
              value={custom ? '' : source}
              onChange={(e) => changeSource(e.target.value)}
            >
              {sources.map((s) => (
                <option key={s}>{s}</option>
              ))}
              <option value="">Custom source</option>
            </Select>
          </label>
          {custom && (
            <label className="grid gap-1">
              Source name
              <Input
                value={source}
                maxLength={100}
                placeholder="e.g. Instalments"
                onChange={(e) => setSource(e.target.value)}
              />
            </label>
          )}
          <p className="max-w-md flex-1 basis-52 text-xs leading-relaxed text-muted-foreground">
            {custom
              ? 'Use a list name from printTables and enter the field key for each column.'
              : 'Switching sources replaces this draft with columns from the new source.'}
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-[minmax(200px,1fr)_2fr]">
          <section className="min-w-0 rounded-xl border border-border p-3">
            <div className="mb-2 flex items-center justify-between">
              <strong>Columns ({columns.length})</strong>
              <Button
                variant="outline"
                size="sm"
                onClick={add}
                disabled={columns.length >= 32}
              >
                <Plus size={14} />
                Add column
              </Button>
            </div>
            <div className="grid max-h-64 gap-1 overflow-auto">
              {columns.map((c, index) => (
                <button
                  key={index}
                  draggable
                  aria-pressed={index === active}
                  onClick={() => select(index)}
                  onDragStart={(e) => {
                    setDrag(index)
                    e.dataTransfer.setData('text/plain', String(index))
                  }}
                  onDragEnd={() => setDrag(undefined)}
                  onDragOver={(e) => {
                    if (drag !== undefined) e.preventDefault()
                  }}
                  onDrop={(e) => {
                    e.preventDefault()
                    if (drag !== undefined) move(drag, index)
                    setDrag(undefined)
                  }}
                  className="flex min-w-0 items-center gap-2 rounded-lg px-2 py-2.5 text-left hover:bg-muted aria-pressed:bg-accent aria-pressed:text-brand-ink"
                >
                  <GripVertical
                    size={15}
                    className="shrink-0 cursor-grab"
                  />
                  <span className="flex-1 truncate">
                    {c.heading || c.key || 'Untitled'}
                  </span>
                  {c.rule &&
                    (passes(c.rule, fields) ? (
                      <GitBranch size={14} />
                    ) : (
                      <EyeOff size={14} />
                    ))}
                  <span className="text-xs tabular-nums">{c.width}</span>
                </button>
              ))}
            </div>
            <div className="mt-2 flex gap-1 border-t border-border pt-2">
              <Button
                size="icon"
                variant="ghost"
                aria-label="Move column up"
                disabled={!active}
                onClick={() => move(active, active - 1)}
              >
                <ArrowUp size={16} />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Move column down"
                disabled={active === columns.length - 1}
                onClick={() => move(active, active + 1)}
              >
                <ArrowDown size={16} />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="ml-auto text-destructive"
                disabled={columns.length === 1}
                onClick={() => {
                  setColumns(columns.filter((_, i) => i !== active))
                  select(Math.max(0, active - 1))
                }}
              >
                <Trash2 size={14} />
                Remove column
              </Button>
            </div>
          </section>
          <section className="grid min-w-0 content-start gap-4 rounded-xl border border-border bg-muted/30 p-4">
            <strong>
              Column {active + 1} of {columns.length}
            </strong>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1">
                Heading
                <Input
                  value={column.heading}
                  maxLength={100}
                  onChange={(e) => update({ heading: e.target.value })}
                />
              </label>
              <label className="grid gap-1">
                Field key
                <Input
                  list={list}
                  maxLength={100}
                  value={column.key}
                  placeholder="Row property"
                  onChange={(e) => update({ key: e.target.value })}
                />
                <datalist id={list}>
                  {keys.map((key) => (
                    <option
                      key={key}
                      value={key}
                    />
                  ))}
                </datalist>
              </label>
              <label className="grid gap-1">
                Width (parts)
                <Input
                  type="number"
                  min={0.1}
                  step="0.1"
                  max={1000}
                  value={column.width || ''}
                  onChange={(e) => update({ width: Number(e.target.value) })}
                />
              </label>
              <label className="grid gap-1">
                Alignment
                <Select
                  value={column.align}
                  onChange={(e) =>
                    update({ align: e.target.value as TableColumn['align'] })
                  }
                >
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </Select>
              </label>
              <label className="grid gap-1">
                Decimal places
                <Select
                  value={column.decimals ?? ''}
                  onChange={(e) =>
                    update({
                      decimals:
                        e.target.value === '' ? undefined : Number(e.target.value),
                    })
                  }
                >
                  <option value="">As supplied</option>
                  {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </Select>
              </label>
              <Checkbox
                label="Sum in totals row"
                checked={!!column.sum}
                onChange={(e) => update({ sum: e.target.checked })}
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRules(true)}
              >
                <GitBranch size={15} />
                Column visibility
                {column.rule ? ' (' + column.rule.conditions.length + ')' : ''}
              </Button>
              <span className="text-xs text-muted-foreground">
                {width === undefined
                  ? 'Hidden for this sample'
                  : valid
                    ? width.toFixed(2) +
                      ' mm of ' +
                      item.w.toFixed(2) +
                      ' mm · Visible columns share the width.'
                    : 'Check field keys and widths.'}
              </span>
            </div>
          </section>
        </div>
        <section className="min-w-0">
          <div className="mb-2 flex justify-between text-xs">
            <strong>Sample preview</strong>
            <span>
              {model.data.length} rows · {visible.length} visible columns
            </span>
          </div>
          <div className="max-h-48 overflow-auto rounded-xl border border-border">
            {rows.length && valid ? (
              <table
                aria-label="Table sample"
                className="w-full table-fixed text-xs tabular-nums"
              >
                <colgroup>
                  {model.columns.map((c, i) => (
                    <col
                      key={i}
                      style={{ width: (c.mm / item.w) * 100 + '%' }}
                    />
                  ))}
                </colgroup>
                <tbody>
                  {rows.map((row, i) => (
                    <tr
                      key={i}
                      className={
                        i === 0 || (item.totals !== false && i === rows.length - 1)
                          ? 'bg-muted font-semibold'
                          : ''
                      }
                    >
                      {row.map((cell, j) => (
                        <td
                          key={j}
                          style={{ textAlign: model.columns[j].align }}
                          className="truncate border-b border-border px-3 py-2"
                          title={cell}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="p-4 text-muted-foreground">
                {!valid
                  ? 'Enter a source, a field key and a width above 0 up to 1000 for each column.'
                  : !visible.length
                    ? 'All columns are hidden. The table will collapse.'
                    : 'No rows for this source. The table will collapse until data is provided.'}
              </p>
            )}
          </div>
        </section>
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={close}
          >
            Cancel
          </Button>
          <Button
            disabled={!valid}
            onClick={() => {
              editor.patch({ source: name, columns: draft.columns })
              close()
            }}
          >
            Apply columns
          </Button>
        </div>
      </div>
      {rules && (
        <RuleForm
          column
          editor={editor}
          name={column.heading || column.key}
          rule={column.rule}
          group={false}
          close={() => setRules(false)}
          apply={(_, rule) => {
            update({ rule })
            setRules(false)
          }}
        />
      )}
    </Modal>
  )
}
