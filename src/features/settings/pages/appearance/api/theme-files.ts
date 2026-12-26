import { companyDetails } from '@/app/company'
import { themeFileLimit } from '../constants/theme-file'
import { parseThemes, serializeThemes } from '../content/theme-file'
import type { SavedTheme } from './local-settings'

export async function readThemeFile(file: File) {
  if (file.size > themeFileLimit)
    throw new Error('Choose a JSON file smaller than 10 MB.')
  const text = await file.text().catch(() => {
    throw new Error('Could not read this file. Try selecting it again.')
  })
  return parseThemes(text)
}

export function downloadThemes(themes: SavedTheme[]) {
  const title = themes.length === 1 ? themes[0].name : 'themes'
  const filename = (companyDetails.name + '-' + title)
    .replace(/[^\p{L}\p{N}_-]+/gu, '-')
    .toLowerCase()
  const blob = new Blob([serializeThemes(themes)], {
    type: 'application/json;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.download = filename + '.json'
  link.href = url
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
