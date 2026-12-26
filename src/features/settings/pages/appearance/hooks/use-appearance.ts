import { useTheme } from '@/theme/use-theme'
import { defaultPreferences, paletteOf, presets } from '@/theme/presets'
import { fields } from '../constants/options'
import type { Palette, Preset } from '@/theme/types'

export function useAppearance() {
  const { colors, update } = useTheme()
  const selected = presets.find((preset) =>
    fields.every(({ key }) => preset[key] === colors[key]),
  )
  function changeColor(key: keyof Palette, color: string) {
    update({ colors: { ...colors, [key]: color.toLowerCase() } })
  }
  function choosePreset(preset: Preset) {
    update({ colors: paletteOf(preset) })
  }
  return { selected, changeColor, choosePreset, reset: () => update(defaultPreferences) }
}
