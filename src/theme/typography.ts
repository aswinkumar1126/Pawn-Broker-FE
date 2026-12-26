export const fontNames = [
  'Inter',
  'Manrope',
  'Poppins',
  'Lato',
  'System UI',
  'Georgia',
  'Times New Roman',
] as const
export const densities = ['Compact', 'Comfortable'] as const
export const fontStacks = {
  Poppins: '"Poppins", system-ui, sans-serif',
  Lato: '"Lato", system-ui, sans-serif',
  'Times New Roman': '"Times New Roman", Times, serif',
  Inter: '"Inter Variable", system-ui, sans-serif',
  Manrope: '"Manrope Variable", system-ui, sans-serif',
  'System UI': 'system-ui, sans-serif',
  Georgia: 'Georgia, "Times New Roman", serif',
}

export const sizeNames = ['Small', 'Standard', 'Large'] as const
export const typeScales = {
  Small: { '2xs': 10, xs: 11, sm: 12, base: 13, md: 14, lg: 16 },
  Standard: { '2xs': 11, xs: 12, sm: 13, base: 14, md: 15, lg: 18 },
  Large: { '2xs': 12, xs: 13, sm: 14, base: 15, md: 16, lg: 18 },
}

export const recommendedType = { font: 'Inter', textSize: 'Standard' } as const

export function applyTypography(
  root: { style: Pick<CSSStyleDeclaration, 'setProperty'> },
  font: (typeof fontNames)[number],
  size: (typeof sizeNames)[number],
) {
  root.style.setProperty('--ui-font', fontStacks[font])
  // Only scale type. Leave rem-based spacing and native browser zoom intact.
  for (const [token, px] of Object.entries(typeScales[size])) {
    root.style.setProperty('--text-' + token, px / 16 + 'rem')
  }
}
