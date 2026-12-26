import { describe, expect, it } from 'vitest'
import { defaultPreferences } from '@/theme/presets'
import { availableNames, parseThemes, serializeThemes } from './theme-file'

const theme = { name: 'Mango', settings: defaultPreferences }
describe('portable theme files', () => {
  it('round trips a full collection including Unicode names and a BOM', () => {
    const themes = [
      theme,
      { name: 'தங்கம்', settings: { ...defaultPreferences, mode: 'system' as const } },
    ]
    expect(parseThemes('\uFEFF' + serializeThemes(themes))).toEqual(themes)
  })
  it('defaults older files to uppercase and preserves explicit casing', () => {
    const file = JSON.parse(serializeThemes([theme]))
    const options = file.themes[0].settings.options
    delete options.headerCase
    expect(parseThemes(JSON.stringify(file))[0].settings.options.headerCase).toBe(
      'Uppercase',
    )
    options.headerCase = 'Lowercase'
    expect(parseThemes(JSON.stringify(file))[0].settings.options.headerCase).toBe(
      'Lowercase',
    )
    options.headerCase = 'invalid'
    expect(() => parseThemes(JSON.stringify(file))).toThrow('Invalid theme setting')
  })
  it('rejects invalid, incomplete and future formats', () => {
    const valid = JSON.parse(serializeThemes([theme]))
    expect(() => parseThemes('invalid')).toThrow('Invalid JSON')
    expect(() => parseThemes(JSON.stringify({ ...valid, version: 2 }))).toThrow('version')
    expect(() => parseThemes(JSON.stringify({ ...valid, themes: [] }))).toThrow()
    for (const value of [
      { font: 'unknown' },
      { options: {} },
      { privacy: true },
      { options: { ...defaultPreferences.options, sidebarWidth: 9999 } },
      { colors: { ...theme.settings.colors, primary: 'red' } },
    ]) {
      const bad = { ...theme, settings: { ...theme.settings, ...value } }
      expect(() =>
        parseThemes(JSON.stringify({ ...valid, themes: [theme, bad] })),
      ).toThrow('Invalid theme setting')
    }
  })
  it('keeps names unique within a file and against saved themes', () => {
    const long = { ...theme, name: 'A'.repeat(40) }
    const names = availableNames(
      [theme, theme, long, long],
      [{ ...theme, name: 'mango' }],
    ).map((t) => t.name)
    expect(names).toEqual(['Mango (2)', 'Mango (3)', long.name, 'A'.repeat(36) + ' (2)'])
  })
})
