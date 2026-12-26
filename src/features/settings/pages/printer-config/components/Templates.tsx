import { jewelleryReceipt } from '../content/templates'
import { hidden } from '../content/visibility'
import { resolveLayout } from '../content/geometry'
import { paginate } from '../content/pagination'
import { useState } from 'react'
import { Copy, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Drawer, ConfirmDialog } from '@/components/ui/overlay'
import type { Branch } from '@/app/demo'
import type { Fields, Kind, Layout, Template } from '../types'
import { readTemplates, saveTemplates } from '../api/profiles'
import { Artwork } from './Artwork'

type Props = {
  branch: Branch
  kind: Kind
  page: Layout
  fields: Fields
  load: (layout: Layout) => void
  close: () => void
}
export function Templates({ branch, kind, page, fields, load, close }: Props) {
  const resolved = resolveLayout(page, fields)
  const [items, setItems] = useState(() => {
    try {
      return readTemplates(branch, kind)
    } catch {
      return null
    }
  })
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [remove, setRemove] = useState<Template>()
  function save(list: Template[]) {
    try {
      saveTemplates(branch, kind, list)
      setItems(list)
      setError('')
      setName('')
    } catch {
      setError('Could not save templates. Check available browser storage.')
    }
  }
  return (
    <Drawer
      open
      onOpenChange={(value) => {
        if (!value) close()
      }}
      title="Templates"
      description={kind + ' · ' + branch.name}
    >
      {!items ? (
        <p role="alert">Cannot read templates on this device.</p>
      ) : (
        <>
          {kind === 'Loan receipt' && (
            <section className="mb-5 rounded-xl border border-border bg-muted/40 p-4">
              <strong>Jewellery receipt</strong>
              <p className="my-2 text-xs leading-relaxed text-muted-foreground">
                80 x 140 mm with linked rows, item totals and a signature. Try different
                sample loans to see the table resize.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  load(jewelleryReceipt())
                  close()
                }}
              >
                Use jewellery receipt
              </Button>
            </section>
          )}
          <form
            onSubmit={(event) => {
              event.preventDefault()
              if (
                items.some(
                  (item) => item.name.toLowerCase() === name.trim().toLowerCase(),
                )
              ) {
                setError('Choose a unique name.')
                return
              }
              save([{ name: name.trim(), layout: page }, ...items])
            }}
          >
            <label>
              Template name
              <Input
                className="mt-2"
                placeholder="e.g. Counter copy"
                required
                maxLength={60}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <Button
              className="mt-3 w-full"
              type="submit"
              disabled={
                !paginate(resolved).length ||
                !name.trim() ||
                !resolved.layers.some((layer) => !hidden(layer))
              }
            >
              <Copy size={16} />
              Save a copy
            </Button>
          </form>
          {error && (
            <p
              role="alert"
              className="mt-3 text-destructive"
            >
              {error}
            </p>
          )}
          <p className="my-5 text-xs leading-relaxed text-muted-foreground">
            Copies stay on this device. Load a design to edit it, then choose Save
            settings to use it for loan records. Your printer selection stays the same.
          </p>
          <div className="grid gap-3">
            {items.map((item) => (
              <div
                key={item.name}
                className="flex items-center gap-4 rounded-xl border border-border p-3"
              >
                <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted">
                  <div
                    className="relative shadow-sm"
                    style={{
                      width: Math.min(68, (68 * item.layout.width) / item.layout.height),
                      aspectRatio: item.layout.width + '/' + item.layout.height,
                    }}
                  >
                    <Artwork
                      page={item.layout}
                      fields={fields}
                      thumbnail
                    />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <strong className="block truncate">{item.name}</strong>
                  <p className="my-1 text-xs text-muted-foreground">
                    {item.layout.width} × {item.layout.height} mm
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      load(item.layout)
                      close()
                    }}
                  >
                    Load design
                  </Button>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={'Delete ' + item.name}
                  onClick={() => setRemove(item)}
                >
                  <Trash2 size={15} />
                </Button>
              </div>
            ))}
          </div>
          <ConfirmDialog
            open={!!remove}
            onOpenChange={() => setRemove(undefined)}
            title="Delete template copy?"
            description={
              'This removes ' +
              remove?.name +
              ' from this device. Your current design stays open.'
            }
            confirmLabel="Delete"
            onConfirm={() => save(items.filter((item) => item !== remove))}
          />
        </>
      )}
    </Drawer>
  )
}
