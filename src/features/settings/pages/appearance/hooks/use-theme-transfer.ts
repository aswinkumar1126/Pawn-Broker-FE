import { useEffect, useRef, useState } from 'react'
import { useTheme } from '@/theme/use-theme'
import { downloadThemes, readThemeFile } from '../api/theme-files'
import type { SavedTheme } from '../api/local-settings'
import { availableNames } from '../content/theme-file'
import { useSavedThemes } from './use-saved-themes'

type ImportReview = {
  items: SavedTheme[]
  index: number
  renamed: boolean
  preview: ReturnType<typeof useTheme.getState>['original']
}

export function useThemeTransfer(notify: (message: string) => void) {
  const { themes, replace } = useSavedThemes()
  const original = useTheme((s) => s.original)
  const [review, setReview] = useState<ImportReview | null>(null)
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)
  const request = useRef(0)
  useEffect(
    () => () => {
      request.current++
    },
    [],
  )

  function show(items: SavedTheme[], index: number, renamed: boolean) {
    const item = items[index]
    useTheme.getState().preview(item.settings, item.name)
    setReview({ items, index, renamed, preview: useTheme.getState().original })
  }

  async function read(file: File) {
    const id = ++request.current
    setReading(true)
    setError('')
    notify('')
    try {
      const incoming = await readThemeFile(file)
      if (id !== request.current || useTheme.getState().original) return
      const items = availableNames(incoming, useSavedThemes.getState().themes)
      show(
        items,
        0,
        items.some((item, i) => item.name !== incoming[i].name),
      )
    } catch (e) {
      if (id === request.current)
        setError(e instanceof Error ? e.message : 'Unable to import this file.')
    } finally {
      if (id === request.current) setReading(false)
    }
  }

  function cancel() {
    useTheme.getState().restore()
    setReview(null)
    setError('')
  }

  function save(action: 'one' | 'all' | 'apply') {
    if (!review) return
    const active = review.items[review.index]
    const items = action === 'all' ? review.items : [active]
    const next = availableNames(items, themes)
    if (!replace([...next, ...themes])) {
      setError(
        'Could not save themes. Check browser storage or import one theme at a time.',
      )
      return
    }
    cancel()
    if (action === 'apply') {
      useTheme.getState().update(active.settings)
      notify(
        useTheme.getState().persistent
          ? 'Theme imported and applied.'
          : 'Imported. Active theme lasts for this session only.',
      )
    } else
      notify(
        next.length === 1
          ? 'Imported ' + next[0].name + '.'
          : 'Imported ' + next.length + ' themes.',
      )
  }

  function download(items: SavedTheme[]) {
    setError('')
    try {
      downloadThemes(items)
    } catch {
      setError('Unable to export these themes. Check the saved settings and try again.')
    }
  }
  return {
    review: review?.preview === original ? review : null,
    read,
    reading,
    error,
    cancel,
    save,
    download,
    select(index: number) {
      if (review) show(review.items, index, review.renamed)
    },
  }
}
