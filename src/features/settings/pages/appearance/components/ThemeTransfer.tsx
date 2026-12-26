import { useRef } from 'react'
import { Download, Upload, FileJson } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/input'
import { useSavedThemes } from '../hooks/use-saved-themes'
import type { useThemeTransfer } from '../hooks/use-theme-transfer'

type Props = { transfer: ReturnType<typeof useThemeTransfer> }

export function ThemeTransfer({ transfer }: Props) {
  const file = useRef<HTMLInputElement>(null)
  const themes = useSavedThemes((s) => s.themes)
  const { review, error, reading, read, select, save, cancel, download } = transfer
  const item = review?.items[review.index]
  return (
    <div className="theme-transfer">
      <h2 className="flex items-center gap-2">
        <FileJson size={16} />
        {review ? 'Import preview' : 'Transfer themes'}
      </h2>
      {review && item ? (
        <>
          <p>
            Review the appearance before saving. Your current theme stays saved until you
            choose to apply this one.
          </p>
          {review.items.length > 1 && (
            <label className="mt-3 block text-xs">
              Preview theme · {review.index + 1} of {review.items.length}
              <Select
                className="mt-1 w-full"
                aria-label="Preview imported theme"
                value={review.index}
                onChange={(e) => select(Number(e.target.value))}
              >
                {review.items.map((theme, i) => (
                  <option
                    key={theme.name}
                    value={i}
                  >
                    {theme.name}
                  </option>
                ))}
              </Select>
            </label>
          )}
          <div className="saved-theme">
            <div className="theme-strip">
              {Object.values(item.settings.colors).map((color, i) => (
                <span
                  key={i}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <strong>{item.name}</strong>
            <p>
              {item.settings.font} · {item.settings.mode} · {item.settings.density}
            </p>
          </div>
          {review.renamed && (
            <p>Duplicate names have been numbered to keep existing themes intact.</p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={() => save('one')}
            >
              Import theme
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => save('apply')}
            >
              Import and apply
            </Button>
            {review.items.length > 1 && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => save('all')}
              >
                Import all ({review.items.length})
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={cancel}
            >
              Cancel import
            </Button>
          </div>
        </>
      ) : (
        <>
          <p>
            Move your themes between devices with a JSON file. Preview each theme before
            importing.
          </p>
          <input
            ref={file}
            type="file"
            accept=".json,application/json"
            hidden
            aria-label="Theme JSON file"
            onChange={(e) => {
              const chosen = e.target.files?.[0]
              e.target.value = ''
              if (chosen) void read(chosen)
            }}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={reading}
              onClick={() => file.current?.click()}
            >
              <Upload size={14} />
              {reading ? 'Reading…' : 'Import JSON'}
            </Button>
            {themes.length > 0 && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => download(themes)}
              >
                <Download size={14} />
                Export all
              </Button>
            )}
          </div>
        </>
      )}
      {error && (
        <p
          role="alert"
          className="mt-2 break-words text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  )
}
