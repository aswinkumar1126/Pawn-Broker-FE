import { storagePrefix } from '@/app/storage'
import { useState } from 'react'
import {
  initialOptions,
  type Options,
  summaries,
  type Summary,
} from '../constants/options'
import type { Source, Report } from '../types'

type Settings = {
  options: Options
  orientation: Report['orientation']
  methods: Record<string, Summary>
  hidden: string[]
  totals: boolean
}
export function useExportSettings(source: Source) {
  const key =
    storagePrefix + 'export.' + source.filename + (source.grouped ? '.grouped' : '')
  const defaults: Settings = {
    options: initialOptions,
    orientation: 'landscape',
    hidden: [],
    methods: {},
    totals: !!source.grouped,
  }
  const [stored] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? 'null') as Settings | null
      if (
        !saved ||
        !Array.isArray(saved.hidden) ||
        !['portrait', 'landscape'].includes(saved.orientation) ||
        !['small', 'medium', 'normal', 'large'].includes(saved.options.fontSize)
      )
        return null
      const options = { ...initialOptions }
      for (const k of Object.keys(initialOptions) as (keyof Options)[]) {
        if (k !== 'fontSize' && typeof saved.options[k] === 'boolean')
          options[k] = saved.options[k]
      }
      options.fontSize =
        String(saved.options.fontSize) === 'normal' ? 'medium' : saved.options.fontSize
      const totals = !!source.grouped && !!saved.totals
      const hidden = source.columns
        .filter((col, i) => saved.hidden.includes(col.label) && (!totals || i > 0))
        .map((col) => col.label)
      return {
        orientation: saved.orientation,
        methods: Object.fromEntries(
          Object.entries(saved.methods ?? {}).filter(([, method]) =>
            summaries.includes(method),
          ),
        ),
        options,
        totals,
        hidden: hidden.length === source.columns.length ? [] : hidden,
      }
    } catch {
      return null
    }
  })
  const [settings, setSettings] = useState<Settings>(stored ?? defaults)
  const [remember, setRemember] = useState(() => {
    try {
      return localStorage.getItem(key) !== 'false'
    } catch {
      return true
    }
  })
  function update(patch: Partial<Settings>) {
    setSettings((previous) => ({ ...previous, ...patch }))
  }
  function persist() {
    if (remember) localStorage.setItem(key, JSON.stringify(settings))
    else localStorage.setItem(key, 'false')
  }
  return {
    settings,
    update,
    remember,
    setRemember,
    persist,
    reset: () => setSettings(defaults),
  }
}
