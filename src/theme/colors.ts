import type { Palette } from './types'

function luminance(hex: string) {
  const channels = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
}

export function foreground(hex: string) {
  const lightness = luminance(hex)
  return lightness > 0.179 ? '#000000' : '#ffffff'
}

// Keep the chosen hue, adjusting brightness only where lettering needs more contrast.
export function readableOn(color: string, background: string, contrast = 4.5) {
  const base = luminance(background)
  const target = foreground(background) === '#ffffff' ? 255 : 0
  for (let step = 0; step <= 20; step++) {
    const candidate =
      '#' +
      [1, 3, 5]
        .map((start) => {
          const channel = parseInt(color.slice(start, start + 2), 16)
          return Math.round(channel + ((target - channel) * step) / 20)
            .toString(16)
            .padStart(2, '0')
        })
        .join('')
    const value = luminance(candidate)
    if ((Math.max(base, value) + 0.05) / (Math.min(base, value) + 0.05) >= contrast)
      return candidate
  }
  return foreground(background)
}

export function themeVariables(colors: Palette, dark: boolean) {
  const { primary, secondary, accent, sidebar, sidebarPrimary } = colors
  const surface = dark ? '#172033' : '#ffffff'
  const ink = readableOn(primary, surface)
  return {
    '--primary': primary,
    '--primary-foreground': foreground(primary),
    '--secondary': secondary,
    '--chart-secondary': readableOn(secondary, surface, 3),
    '--secondary-foreground': foreground(secondary),
    '--accent': accent,
    '--accent-foreground': readableOn(primary, accent),
    '--sidebar': sidebar,
    '--sidebar-foreground': foreground(sidebar),
    '--sidebar-primary': readableOn(sidebarPrimary, sidebar),
    '--brand-ink': ink,
    '--ring': ink,
  }
}
