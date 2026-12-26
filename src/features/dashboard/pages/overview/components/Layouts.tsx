import { useState } from 'react'
import { Layers, Plus, Copy, Trash2, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/input'
import { Modal } from '@/components/ui/overlay'
import type { Builder } from '../hooks/use-widgets'
import { createLayout } from '../content/layout'

export function Layouts({ builder: b }: { builder: Builder }) {
  const [mode, open] = useState<'New' | 'Duplicate' | 'Rename' | 'Delete'>()
  const [name, setName] = useState('')
  const [template, setTemplate] = useState('Overview')
  const { layout, library } = b
  function start(next: NonNullable<typeof mode>) {
    setName(
      next === 'Rename'
        ? layout.name
        : next === 'Duplicate'
          ? layout.name.slice(0, 37) + ' copy'
          : '',
    )
    setTemplate('Overview')
    open(next)
  }
  const duplicate = library.layouts.some(
    (item) =>
      (mode !== 'Rename' || item !== layout) &&
      item.name.toLowerCase() === name.trim().toLowerCase(),
  )
  function submit() {
    const title = name.trim()
    if (mode === 'Delete') b.remove()
    else if (!title || duplicate) return
    else if (mode === 'Rename') b.patch({ name: title })
    else if (mode === 'Duplicate') b.add({ ...layout, name: title })
    else if (template === 'Performance')
      b.add({
        ...createLayout(title, [
          'Portfolio',
          'Cash flow',
          'Loan status',
          'Branch comparison',
          'Targets',
        ]),
        metrics: ['Disbursed', 'Collected', 'Loan portfolio', 'Gold pledged'],
      })
    else if (template === 'Operations')
      b.add(
        createLayout(title, [
          'Portfolio',
          'Task inbox',
          'Approval queue',
          'Recent loans',
        ]),
      )
    else b.add(createLayout(title))
    open(undefined)
  }
  return (
    <>
      <div className="db-layouts">
        <Layers size={16} />
        <select
          aria-label="Saved dashboard"
          value={library.active}
          onChange={(e) => b.switchTo(e.target.value)}
        >
          {library.layouts.map((l) => (
            <option key={l.name}>{l.name}</option>
          ))}
        </select>
        {(
          [
            ['New', Plus],
            ['Duplicate', Copy],
            ['Rename', Pencil],
            ['Delete', Trash2],
          ] as const
        ).map(([label, Icon]) => (
          <button
            key={label}
            disabled={label === 'Delete' && library.layouts.length === 1}
            title={label + ' dashboard'}
            aria-label={label + ' dashboard'}
            onClick={() => start(label)}
          >
            <Icon size={14} />
          </button>
        ))}
      </div>
      {mode && (
        <Modal
          open
          onOpenChange={(v) => {
            if (!v) open(undefined)
          }}
          title={mode + ' dashboard'}
          description={
            mode === 'Delete'
              ? 'Delete “' + layout.name + '” and its saved settings?'
              : 'Dashboards save automatically for this profile on this device.'
          }
        >
          <form
            className="grid gap-4 text-sm"
            onSubmit={(e) => {
              e.preventDefault()
              submit()
            }}
          >
            {mode !== 'Delete' && (
              <label>
                Dashboard name
                <Input
                  autoFocus
                  maxLength={42}
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
            )}
            {duplicate && (
              <p
                role="alert"
                className="text-destructive"
              >
                Choose a different dashboard name.
              </p>
            )}
            {mode === 'New' && (
              <label>
                Starter layout
                <Select
                  value={template}
                  onChange={(e) => setTemplate(e.target.value)}
                >
                  {['Overview', 'Performance', 'Operations'].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </Select>
              </label>
            )}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => open(undefined)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant={mode === 'Delete' ? 'danger' : 'primary'}
                disabled={mode !== 'Delete' && (!name.trim() || duplicate)}
              >
                {mode === 'New'
                  ? 'Create dashboard'
                  : mode === 'Delete'
                    ? 'Confirm delete'
                    : 'Save dashboard'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
