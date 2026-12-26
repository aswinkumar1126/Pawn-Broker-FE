import { expect, it } from 'vitest'
import { foreground, readableOn, themeVariables } from './colors'
import { presets } from './presets'

it('chooses contrasting labels on extreme fills', () => {
  expect(foreground('#ffffff')).toBe('#000000')
  expect(foreground('#000000')).toBe('#ffffff')
  expect(readableOn('#ffffff', '#ffffff')).not.toBe('#ffffff')
  expect(readableOn('#000000', '#000000')).not.toBe('#000000')
})

it('keeps the selected palette across light and dark appearances', () => {
  for (const palette of presets) {
    for (const dark of [true, false]) {
      const tokens = themeVariables(palette, dark)
      expect(tokens['--primary']).toBe(palette.primary)
      expect(tokens['--sidebar']).toBe(palette.sidebar)
      expect(tokens['--brand-ink']).toMatch(/^#[a-f0-9]{6}$/)
    }
  }
})
