import { afterEach, expect, it, vi } from 'vitest'
import { defaultPreferences } from './presets'
import { readPreferences, savePreferences } from './preferences'
import {
  applyTypography,
  fontNames,
  fontStacks,
  sizeNames,
  typeScales,
} from './typography'

afterEach(() => vi.unstubAllGlobals())

it('preserves an existing palette and mode when typography is missing or invalid', () => {
  const colors = { ...defaultPreferences.colors, primary: '#114433' }
  for (const extra of [{}, { font: 'unknown', textSize: 24, contrast: 1 }]) {
    vi.stubGlobal('localStorage', {
      getItem: () => JSON.stringify({ mode: 'dark', colors, ...extra }),
    })
    expect(readPreferences()).toEqual({ ...defaultPreferences, mode: 'dark', colors })
  }
})

it('round trips typography and contrast alongside colors', () => {
  const saved = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => saved.get(key),
    setItem: (key: string, value: string) => saved.set(key, value),
  })
  const choice = {
    ...defaultPreferences,
    font: 'Poppins',
    density: 'Compact',
    textSize: 'Large',
    contrast: true,
  } as const
  expect(savePreferences(choice)).toBe(true)
  expect(readPreferences()).toEqual(choice)
})

it('sets a complete ordered type scale without changing layout spacing', () => {
  const values = new Map<string, string>()
  const style = { setProperty: (key: string, value: string) => values.set(key, value) }
  for (const font of fontNames)
    for (const size of sizeNames) {
      applyTypography({ style }, font, size)
      expect(values.get('--ui-font')).toBe(fontStacks[font])
      const scale = typeScales[size]
      const sizes = Object.values(scale)
      expect(sizes).toEqual([...sizes].sort((a, b) => a - b))
      expect(scale.lg).toBeLessThanOrEqual(18)
      for (const [token, px] of Object.entries(scale))
        expect(values.get('--text-' + token)).toBe(px / 16 + 'rem')
      expect(values.size).toBe(7)
    }
})
