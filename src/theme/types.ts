import type { densities, fontNames, sizeNames } from './typography'
export type Mode = 'light' | 'dark' | 'system'
export type Palette = {
  primary: string
  secondary: string
  accent: string
  sidebar: string
  sidebarPrimary: string
}
export type Preset = Palette & { name: string }
export type Preferences = {
  options: import('./workspace').WorkspaceOptions
  font: (typeof fontNames)[number]
  textSize: (typeof sizeNames)[number]
  contrast: boolean
  density: (typeof densities)[number]
  mode: Mode
  colors: Palette
}
