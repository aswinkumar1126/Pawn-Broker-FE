import { useState } from 'react'
import type { GridBridge, ViewState } from '../types'
import { usePreference } from '@/app/use-preference'
import { parseView } from '../api/views'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/overlay'
import { Bookmark, Trash2 } from 'lucide-react'

type View = { name: string; query: string; state: ViewState }
export function Views({
  scope,
  bridge,
  query,
  search,
}: {
  scope: string
  bridge: GridBridge
  query?: string
  search?: (query: string) => void
}) {
  const [open, show] = useState(false)
  const [name, set] = useState('')
  const [views, save] = usePreference<View[]>(
    'grid.' + scope,
    [],
    (items) =>
      Array.isArray(items) &&
      items.every(
        (v) =>
          v &&
          typeof v.name === 'string' &&
          typeof v.query === 'string' &&
          parseView(v.state),
      ),
    true,
  )
  const duplicate = views.some((v) => v.name.toLowerCase() === name.trim().toLowerCase())
  return (
    <>
      <button
        className="grid-tool"
        onClick={() => show(true)}
      >
        <Bookmark size={15} />
        Views{views.length > 0 && <b>{views.length}</b>}
      </button>
      <Modal
        open={open}
        onOpenChange={show}
        title="Personal views"
        description="Save columns, filters, calculations and rules in this browser tab."
      >
        <form
          className="tools-line"
          onSubmit={(e) => {
            e.preventDefault()
            if (duplicate || !name.trim()) return
            save([
              ...views,
              { name: name.trim(), query: query ?? '', state: bridge.capture() },
            ])
            set('')
            show(false)
          }}
        >
          <Input
            aria-label="View name"
            placeholder="View name"
            maxLength={48}
            className="min-w-0 flex-1"
            value={name}
            onChange={(e) => set(e.target.value)}
          />
          <Button
            type="submit"
            disabled={duplicate || !name.trim()}
            size="sm"
          >
            Save view
          </Button>
        </form>
        {duplicate && <p role="alert">Choose a different name.</p>}
        {views.map((v) => (
          <div
            className="tools-line mt-3"
            key={v.name}
          >
            <button
              className="min-w-0 flex-1 truncate text-left text-sm text-brand-ink"
              onClick={() => {
                search?.(v.query)
                bridge.restore(v.state)
                show(false)
              }}
            >
              {v.name}
            </button>
            <button
              className="grid-icon"
              aria-label={'Remove ' + v.name}
              onClick={() => save(views.filter((item) => item !== v))}
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </Modal>
    </>
  )
}
