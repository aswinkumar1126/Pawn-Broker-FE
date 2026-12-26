import { workspaceSchema } from './workspace'
import { storagePrefix } from '../app/storage'
import { densities, fontNames, sizeNames } from './typography'
import { z } from 'zod'
import { defaultPreferences } from './presets'
import type { Preferences } from './types'

const key = 'pawn-broker.appearance.v1'
const hex = z.string().regex(/^#[0-9a-f]{6}$/i)
export const preferenceSchema = z.object({
  options: workspaceSchema,
  font: z.enum(fontNames).catch(defaultPreferences.font),
  textSize: z.enum(sizeNames).catch(defaultPreferences.textSize),
  density: z.enum(densities).catch(defaultPreferences.density),
  contrast: z.boolean().catch(false),
  mode: z.enum(['light', 'dark', 'system']),
  colors: z.object({
    primary: hex,
    secondary: hex,
    accent: hex,
    sidebar: hex,
    sidebarPrimary: hex,
  }),
})

export function readPreferences(): Preferences {
  try {
    const raw = JSON.parse(localStorage.getItem(key) ?? 'null') ?? defaultPreferences
    const preferences = preferenceSchema.parse(raw)
    if (
      (raw === defaultPreferences || !raw.options) &&
      localStorage.getItem(storagePrefix + 'compact') === 'true'
    ) {
      return {
        ...preferences,
        options: { ...preferences.options, sidebarMode: 'Hover expand' },
      }
    }
    return preferences
  } catch {
    return defaultPreferences
  }
}

export function savePreferences(value: Preferences) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
