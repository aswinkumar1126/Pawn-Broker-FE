import { defaults } from './workspace'
import { recommendedType } from './typography'
import { companyDetails } from '@/app/company'
import type { Preset, Preferences } from './types'

export const presets: Preset[] = [
  {
    name: companyDetails.name,
    primary: '#08785d',
    secondary: '#c59b51',
    accent: '#def4eb',
    sidebar: '#102338',
    sidebarPrimary: '#f4ce88',
  },
  {
    name: 'Ocean',
    primary: '#275bce',
    secondary: '#14b8c4',
    accent: '#e3edff',
    sidebar: '#0d1d3c',
    sidebarPrimary: '#85e9f3',
  },
  {
    name: 'Iris',
    primary: '#7048c4',
    secondary: '#d690da',
    accent: '#efe9ff',
    sidebar: '#251c42',
    sidebarPrimary: '#d9bdff',
  },
  {
    name: 'Ember',
    primary: '#ba472a',
    secondary: '#f39a46',
    accent: '#ffebe1',
    sidebar: '#361f21',
    sidebarPrimary: '#ffbf8b',
  },
  {
    name: 'Rose',
    primary: '#b32f63',
    secondary: '#ec8e98',
    accent: '#ffe5ef',
    sidebar: '#381a30',
    sidebarPrimary: '#ffb6d1',
  },
  {
    name: 'Slate',
    primary: '#475569',
    secondary: '#94a3b8',
    accent: '#e9eef5',
    sidebar: '#18212e',
    sidebarPrimary: '#ccd7ed',
  },
]

export const defaultPreferences: Preferences = {
  ...recommendedType,
  options: defaults,
  contrast: false,
  density: 'Comfortable',
  mode: 'light',
  colors: paletteOf(presets[0]),
}

export function paletteOf({
  primary,
  secondary,
  accent,
  sidebar,
  sidebarPrimary,
}: Preset) {
  return { primary, secondary, accent, sidebar, sidebarPrimary }
}
