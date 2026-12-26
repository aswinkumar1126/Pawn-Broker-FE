import { applyWorkspace, type WorkspaceOptions } from './workspace'
import { applyTypography } from './typography'
import { create } from 'zustand'
import { preferenceSchema, readPreferences, savePreferences } from './preferences'
import type { Preferences } from './types'
import { themeVariables } from './colors'

type ThemeStore = Preferences & {
  original: { settings: Preferences; name: string } | null
  preview: (settings: Preferences, name: string) => void
  restore: () => void
  dark: boolean
  persistent: boolean
  configure: (patch: Partial<WorkspaceOptions>) => void
  update: (patch: Partial<Preferences>) => void
}

const media = window.matchMedia('(prefers-color-scheme: dark)')

function apply(settings: Preferences) {
  const { colors, mode, font, textSize, contrast, density } = settings
  const root = document.documentElement
  const dark = mode === 'dark' || (mode === 'system' && media.matches)
  root.classList.toggle('dark', dark)
  root.classList.toggle('higher-contrast', contrast)
  root.dataset.density = density
  applyTypography(root, font, textSize)
  applyWorkspace(root, settings)
  root.style.colorScheme = dark ? 'dark' : 'light'
  for (const [token, value] of Object.entries(themeVariables(colors, dark))) {
    root.style.setProperty(token, value)
  }
  return dark
}

// Apply stored colors before mounting the router, including on direct page visits.
const initial = readPreferences()

export const useTheme = create<ThemeStore>((set, get) => ({
  ...initial,
  dark: apply(initial),
  persistent: true,
  original: null,
  preview(settings, name) {
    const original = {
      settings: get().original?.settings ?? preferenceSchema.parse(get()),
      name,
    }
    set({ ...settings, original, dark: apply(settings) })
  },
  restore() {
    const original = get().original
    if (original)
      set({ ...original.settings, original: null, dark: apply(original.settings) })
  },
  configure(patch) {
    get().restore()
    get().update({ options: { ...get().options, ...patch } })
  },
  update(patch) {
    const base = get().original?.settings ?? get()
    const { colors, mode, font, textSize, contrast, density } = base
    const next = {
      options: base.options,
      colors,
      mode,
      font,
      textSize,
      contrast,
      density,
      ...patch,
    }
    set({ ...next, original: null, dark: apply(next), persistent: savePreferences(next) })
  },
}))

function onSystemChange() {
  const state = useTheme.getState()
  if (state.mode === 'system') useTheme.setState({ dark: apply(state) })
}
media.addEventListener('change', onSystemChange)
import.meta.hot?.dispose(() => media.removeEventListener('change', onSystemChange))
