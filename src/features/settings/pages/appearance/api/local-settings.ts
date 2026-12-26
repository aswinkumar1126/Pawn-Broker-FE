import { themeNameLimit } from '../constants/theme-file'
import { z } from 'zod'
import { preferenceSchema } from '@/theme/preferences'
import { displaySchema } from '../constants/display'

const themes = z.array(
  z.object({
    name: z.string().trim().min(1).max(themeNameLimit),
    settings: preferenceSchema,
  }),
)
export type SavedTheme = z.infer<typeof themes>[number]
const schemas = { themes, display: displaySchema }
function storageKey(key: keyof typeof schemas) {
  return 'pawn-broker.appearance.' + key + '.v1'
}
export function loadLocal<K extends keyof typeof schemas>(
  key: K,
): z.infer<(typeof schemas)[K]> | undefined {
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey(key)) ?? 'null')
    return schemas[key].parse(raw) as z.infer<(typeof schemas)[K]>
  } catch {
    return undefined
  }
}
export function saveLocal<K extends keyof typeof schemas>(
  key: K,
  value: z.infer<(typeof schemas)[K]>,
) {
  try {
    localStorage.setItem(storageKey(key), JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
