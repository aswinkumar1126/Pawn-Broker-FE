import { useEffect, useState } from 'react'
import { themeNameLimit } from '../constants/theme-file'
import { ThemeTransfer } from './ThemeTransfer'
import { useThemeTransfer } from '../hooks/use-theme-transfer'
import { Bookmark, Download, Check, Eye, Trash2, Pencil } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/theme/use-theme'
import { preferenceSchema } from '@/theme/preferences'
import { useSavedThemes } from '../hooks/use-saved-themes'
import type { SavedTheme } from '../api/local-settings'

export function SavedThemes() {
  const state = useTheme()
  const { preview, restore, update, original } = state
  const { themes, replace } = useSavedThemes()
  const [name, setName] = useState('')
  const [message, notify] = useState('')
  const [pending, setPending] = useState<{
    item: SavedTheme
    action: 'Delete' | 'Update' | 'Rename'
  } | null>(null)
  const [rename, setRename] = useState('')
  const transfer = useThemeTransfer((message) => {
    notify(message)
    setPending(null)
  })
  const current = preferenceSchema.parse(state)
  useEffect(() => () => restore(), [restore])

  function commit(items: SavedTheme[], message: string) {
    if (!replace(items)) {
      notify('Unable to save. Check browser storage and try again.')
      return
    }
    setName('')
    setPending(null)
    notify(message)
  }
  function valid(value: string, except?: SavedTheme) {
    if (!value.trim()) {
      notify('Enter a theme name.')
      return false
    }
    if (
      themes.some(
        (t) => t !== except && t.name.toLowerCase() === value.trim().toLowerCase(),
      )
    ) {
      notify('This name is already in use. Choose another name.')
      return false
    }
    return true
  }
  function confirm() {
    if (!pending) return
    const { item, action } = pending
    if (action === 'Rename' && !valid(rename, item)) return
    if (action === 'Delete')
      commit(
        themes.filter((t) => t !== item),
        'Theme deleted.',
      )
    else
      commit(
        themes.map((t) =>
          t !== item
            ? t
            : action === 'Rename'
              ? { ...item, name: rename.trim() }
              : { ...item, settings: current },
        ),
        action === 'Rename' ? 'Theme renamed.' : 'Theme updated.',
      )
  }
  if (transfer.review) return <ThemeTransfer transfer={transfer} />
  return (
    <>
      <div>
        <h2 className="flex items-center gap-2">
          <Bookmark size={16} />
          Save current theme
        </h2>
        <p>
          Keep colors, mode, type, component styles, layout and tables in this browser.
          Regional and privacy settings stay independent.
        </p>
        {original ? (
          <div className="theme-confirm">
            <strong>Previewing {original.name}</strong>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                onClick={() => {
                  update(current)
                  notify(
                    useTheme.getState().persistent
                      ? 'Theme applied.'
                      : 'Applied for this session only. Storage unavailable.',
                  )
                }}
              >
                Apply theme
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={restore}
              >
                Cancel preview
              </Button>
            </div>
          </div>
        ) : (
          <form
            className="mt-3 flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (valid(name))
                commit(
                  [{ name: name.trim(), settings: current }, ...themes],
                  'Theme saved.',
                )
            }}
          >
            <Input
              className="min-w-0 flex-1 basis-32"
              aria-label="Theme name"
              maxLength={themeNameLimit}
              placeholder="e.g. Emerald desk"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Button
              type="submit"
              size="sm"
            >
              Save theme
            </Button>
          </form>
        )}
        {message && <p role="status">{message}</p>}
      </div>
      {!original && <ThemeTransfer transfer={transfer} />}
      <div>
        <h2>
          My themes <small>{themes.length}</small>
        </h2>
        {!themes.length && (
          <p>
            Your saved themes will appear here. Try a preset or customize your colors,
            then give your theme a name.
          </p>
        )}
        {themes.map((item) => {
          const { colors, font, mode, density } = item.settings
          const same = JSON.stringify(current) === JSON.stringify(item.settings)
          return (
            <article
              className="saved-theme"
              key={item.name}
            >
              <div className="theme-strip">
                {Object.values(colors).map((color, i) => (
                  <span
                    key={i}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <strong>{item.name}</strong>
              <p>
                {font} · {mode} · {density}
              </p>
              {pending?.item === item ? (
                <div className="theme-confirm">
                  {pending.action === 'Rename' ? (
                    <Input
                      aria-label="New theme name"
                      maxLength={themeNameLimit}
                      value={rename}
                      onChange={(e) => setRename(e.target.value)}
                    />
                  ) : (
                    <span>
                      {pending.action === 'Delete'
                        ? 'Delete this saved theme?'
                        : 'Replace with your current settings?'}
                    </span>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      onClick={confirm}
                    >
                      Confirm {pending.action.toLowerCase()}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPending(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {same ? (
                    <span className="flex items-center gap-1 text-xs text-brand-ink">
                      <Check size={14} />
                      {original ? 'Preview' : 'Current'}
                    </span>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label={'Preview ' + item.name}
                      onClick={() => {
                        setPending(null)
                        notify('')
                        preview(item.settings, item.name)
                      }}
                    >
                      <Eye size={14} />
                      Preview
                    </Button>
                  )}
                  {!original && (
                    <>
                      {!same && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setPending({ item, action: 'Update' })}
                        >
                          Update
                        </Button>
                      )}
                      <button
                        className="ml-auto p-2"
                        title="Export JSON"
                        aria-label={'Export ' + item.name + ' as JSON'}
                        onClick={() => transfer.download([item])}
                      >
                        <Download size={15} />
                      </button>
                      <button
                        aria-label={'Rename ' + item.name}
                        title="Rename"
                        className="p-2"
                        onClick={() => {
                          setRename(item.name)
                          setPending({ item, action: 'Rename' })
                        }}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        aria-label={'Delete ' + item.name}
                        title="Delete"
                        className="p-2"
                        onClick={() => setPending({ item, action: 'Delete' })}
                      >
                        <Trash2 size={15} />
                      </button>
                    </>
                  )}
                </div>
              )}
            </article>
          )
        })}
      </div>
    </>
  )
}
