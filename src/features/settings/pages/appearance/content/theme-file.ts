import { z } from 'zod'
import { preferenceSchema } from '@/theme/preferences'
import type { SavedTheme } from '../api/local-settings'
import { themeFileType, themeFileVersion, themeNameLimit } from '../constants/theme-file'

// Local storage can recover older defaults. A file must validate before it can change the preview.
const fields = preferenceSchema.shape
const options = fields.options.removeCatch().shape
const strictOptions = Object.fromEntries(
  Object.entries(options).map(([key, field]) => [key, field.removeCatch()]),
) as { [K in keyof typeof options]: ReturnType<(typeof options)[K]['removeCatch']> }

const fileSchema = z.strictObject({
  format: z.literal(themeFileType),
  version: z.literal(themeFileVersion),
  themes: z
    .array(
      z.strictObject({
        name: z.string().trim().min(1).max(themeNameLimit),
        settings: z.strictObject({
          mode: fields.mode,
          colors: fields.colors.strict(),
          density: fields.density.removeCatch(),
          font: fields.font.removeCatch(),
          textSize: fields.textSize.removeCatch(),
          contrast: fields.contrast.removeCatch(),
          options: z.strictObject({
            ...strictOptions,
            // Theme files exported before header casing was configurable omit it.
            headerCase: strictOptions.headerCase.default('Uppercase'),
          }),
        }),
      }),
    )
    .min(1),
})

export function serializeThemes(themes: SavedTheme[]) {
  const file = fileSchema.parse({
    format: themeFileType,
    version: themeFileVersion,
    themes,
  })
  return JSON.stringify(file, null, 2)
}

export function parseThemes(text: string): SavedTheme[] {
  let data: unknown
  try {
    data = JSON.parse(text.replace(/^\uFEFF/, ''))
  } catch {
    throw new Error('Invalid JSON. Choose a file exported from My themes.')
  }
  const result = fileSchema.safeParse(data)
  if (!result.success) {
    const field = result.error.issues[0].path.join('.')
    if (field === 'version')
      throw new Error('Unsupported theme file version. This app accepts version 1.')
    if (field.startsWith('themes.'))
      throw new Error('Invalid theme setting at ' + field + '. Check the original file.')
    throw new Error('Choose a JSON file exported from My themes with at least one theme.')
  }
  return result.data.themes.map(({ name, settings }) => ({
    name,
    settings: preferenceSchema.parse(settings),
  }))
}

export function availableNames(incoming: SavedTheme[], saved: SavedTheme[]) {
  const used = new Set(saved.map((theme) => theme.name.toLowerCase()))
  const nextCopy = new Map<string, number>()
  return incoming.map((theme) => {
    let name = theme.name
    const key = theme.name.toLowerCase()
    let copy = nextCopy.get(key) ?? 2
    while (used.has(name.toLowerCase())) {
      const suffix = ' (' + copy + ')'
      copy++
      const prefix = theme.name
        .slice(0, themeNameLimit - suffix.length)
        .replace(/[\uD800-\uDBFF]$/, '')
        .trimEnd()
      name = prefix + suffix
    }
    nextCopy.set(key, copy)
    used.add(name.toLowerCase())
    return { ...theme, name }
  })
}
