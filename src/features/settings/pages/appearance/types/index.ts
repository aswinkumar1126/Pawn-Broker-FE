import type { Palette } from '@/theme/types'
export type ColorField = { key: keyof Palette; label: string }
export type PreviewSize = 'desktop' | 'tablet' | 'mobile'
export type Section = (typeof import('../constants/sections').sections)[number]['name']
