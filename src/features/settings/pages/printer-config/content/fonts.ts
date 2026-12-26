import { fontStacks } from '@/theme/typography'
import type { Layer, Layout } from '../types'
import { hidden } from './visibility'

const printStacks = {
  ...fontStacks,
  Arial: 'Arial, sans-serif',
  'Courier New': '"Courier New", monospace',
}

export function printFont(font: Layer['font'], bold: boolean) {
  return (bold ? '700' : '400') + ' 100px ' + printStacks[font]
}

// Canvas captures glyphs at draw time. Load the actual weights before measuring.
export async function loadPrintFonts(page: Layout) {
  const fonts = new Set<string>()
  for (const layer of page.layers) {
    if (hidden(layer) || !['Text', 'Field', 'Dynamic table'].includes(layer.type))
      continue
    fonts.add(printFont(layer.font, layer.bold))
    if (layer.type === 'Dynamic table') fonts.add(printFont(layer.font, true))
  }
  await Promise.all([...fonts].map((font) => document.fonts.load(font, 'Aa 0123 ₹')))
}
