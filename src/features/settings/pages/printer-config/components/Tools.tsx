import { hidden } from '../content/visibility'
import { useState } from 'react'
import {
  Table2,
  Group,
  GitBranch,
  Type,
  Braces,
  Minus,
  Square,
  Image,
  QrCode,
  Barcode,
  LockKeyhole,
  EyeOff,
  Layers,
  GripVertical,
  Link2,
  Search,
} from 'lucide-react'
import { elements, fieldKeys, type Layer } from '../types'
import type { Editor } from '../hooks/use-editor'
import { caption } from '../content/templates'
import { Input } from '@/components/ui/input'

const icons = {
  'Dynamic table': Table2,
  Text: Type,
  Field: Braces,
  Line: Minus,
  Box: Square,
  Logo: Image,
  'QR code': QrCode,
  Barcode,
}

export function Tools({ editor }: { editor: Editor }) {
  const [tab, setTab] = useState<'Fields' | 'Layers'>('Fields')
  const [query, setQuery] = useState('')
  function insert(type: Layer['type'], field?: Layer['field']) {
    return {
      draggable: true,
      onDragStart: (event: React.DragEvent) => {
        event.dataTransfer.effectAllowed = 'copy'
        event.dataTransfer.setData(
          'application/x-print-element',
          type + '|' + (field ?? ''),
        )
      },
      onClick: () => editor.add(type, field ? { field } : {}),
    }
  }
  const list =
    tab === 'Fields'
      ? fieldKeys.filter((name) =>
          name.toLowerCase().includes(query.trim().toLowerCase()),
        )
      : []
  return (
    <aside className="print-tools">
      <div>
        <h2>Insert</h2>
        <div className="grid grid-cols-4 gap-1.5 lg:grid-cols-3">
          {elements.map((type) => {
            const Icon = icons[type]
            return (
              <button
                key={type}
                {...insert(type)}
                className={
                  type === 'Dynamic table' ? 'studio-tile col-span-2' : 'studio-tile'
                }
              >
                <Icon size={17} />
                {type}
              </button>
            )
          })}
        </div>
      </div>
      <div className="studio-library">
        <div className="mb-3 flex gap-1 rounded-lg bg-muted p-1">
          {(['Fields', 'Layers'] as const).map((name) => (
            <button
              key={name}
              aria-pressed={tab === name}
              className="flex flex-1 items-center justify-center gap-1 rounded-md py-1.5 text-xs font-semibold aria-pressed:bg-card aria-pressed:text-brand-ink aria-pressed:shadow-sm"
              onClick={() => {
                setTab(name)
                setQuery('')
              }}
            >
              {name === 'Fields' ? <Braces size={13} /> : <Layers size={13} />}
              {name}
            </button>
          ))}
        </div>
        <div className="relative mb-2">
          <Search
            size={14}
            className="absolute top-2.5 left-2 text-muted-foreground"
          />
          <Input
            aria-label={'Search ' + tab}
            placeholder={'Search ' + tab.toLowerCase()}
            value={query}
            style={{ paddingLeft: 27 }}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="studio-list">
          {tab === 'Layers' &&
            editor.groups
              .filter((group) =>
                group.name.toLowerCase().includes(query.trim().toLowerCase()),
              )
              .map((group) => {
                const members = editor.page.layers.filter(
                  (item) => item.groupId === group.id,
                )
                return (
                  <button
                    key={group.id}
                    className="studio-row font-semibold"
                    aria-pressed={editor.selectedGroup?.id === group.id}
                    onClick={() => editor.selectGroup(group.id)}
                  >
                    {members.every(hidden) ? <EyeOff size={14} /> : <Group size={14} />}
                    <span className="truncate">{group.name}</span>
                    {group.rule && (
                      <GitBranch
                        size={13}
                        className="ml-auto"
                      />
                    )}
                  </button>
                )
              })}

          {tab === 'Fields'
            ? list.map((key) => (
                <button
                  key={key}
                  className="studio-row"
                  {...insert('Field', key)}
                  aria-label={'Insert ' + key}
                >
                  <GripVertical size={14} />
                  {key}
                </button>
              ))
            : [...editor.page.layers]
                .reverse()
                .filter((layer) =>
                  caption(layer).toLowerCase().includes(query.trim().toLowerCase()),
                )
                .map((layer) => {
                  const Icon = hidden(layer)
                    ? EyeOff
                    : layer.locked
                      ? LockKeyhole
                      : layer.after
                        ? Link2
                        : icons[layer.type]
                  return (
                    <button
                      key={layer.id}
                      className="studio-row"
                      aria-pressed={editor.selected.includes(layer)}
                      onClick={(e) =>
                        editor.select(layer.id, e.shiftKey || e.ctrlKey || e.metaKey)
                      }
                    >
                      <Icon size={14} />
                      <span className="truncate">{caption(layer)}</span>
                      {layer.rule && <GitBranch size={12} />}
                      <small className="ml-auto text-muted-foreground">
                        {layer.type}
                      </small>
                    </button>
                  )
                })}
        </div>
      </div>
    </aside>
  )
}
