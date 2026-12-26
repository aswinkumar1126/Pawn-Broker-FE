import { z } from 'zod'
import { foreground } from './colors'
import type { Preferences } from './types'

export const choices = {
  radius: ['Sharp', 'Subtle', 'Rounded', 'Soft'],
  shadow: ['None', 'Soft', 'Medium', 'Elevated'],
  surface: ['Flat', 'Bordered', 'Elevated'],
  inputStyle: ['Outlined', 'Filled', 'Underlined'],
  buttonStyle: ['Solid', 'Soft', 'Outlined'],
  iconWeight: ['Thin', 'Regular', 'Bold'],
  weight: ['Regular', 'Medium', 'Semibold'],
  tracking: ['Tight', 'Normal', 'Relaxed'],
  speed: ['Off', 'Fast', 'Normal', 'Slow'],
  transition: ['None', 'Fade', 'Slide'],
  sidebarMode: ['Expanded', 'Collapsed', 'Hover expand'],
  sidebarStyle: ['Solid', 'Floating', 'Minimal'],
  headerStyle: ['Standard', 'Compact', 'Floating'],
  contentWidth: ['Full width', 'Centered', 'Custom'],
  spacing: ['Tight', 'Normal', 'Spacious'],
  scrollbar: ['Thin', 'Standard', 'Auto-hide'],
  rowSize: ['Auto', 'Compact', 'Standard', 'Comfortable'],
  headerCase: ['Uppercase', 'Original', 'Lowercase'],
  tableFont: ['Auto', 'Small', 'Standard', 'Large'],
  padding: ['Tight', 'Normal', 'Roomy'],
  alignNumbers: ['Left', 'Center', 'Right'],
  headerTone: ['Default', 'Brand', 'Muted', 'Custom'],
  experience: ['Beginner', 'Standard', 'Expert'],
} as const

const color = z.string().regex(/^#[0-9a-f]{6}$/i)
const optionSchema = z.object({
  radius: z.enum(choices.radius).catch('Subtle'),
  shadow: z.enum(choices.shadow).catch('Soft'),
  surface: z.enum(choices.surface).catch('Bordered'),
  inputStyle: z.enum(choices.inputStyle).catch('Outlined'),
  buttonStyle: z.enum(choices.buttonStyle).catch('Solid'),
  iconWeight: z.enum(choices.iconWeight).catch('Regular'),
  weight: z.enum(choices.weight).catch('Regular'),
  tracking: z.enum(choices.tracking).catch('Normal'),
  speed: z.enum(choices.speed).catch('Fast'),
  transition: z.enum(choices.transition).catch('Fade'),
  sidebarMode: z.enum(choices.sidebarMode).catch('Expanded'),
  sidebarStyle: z.enum(choices.sidebarStyle).catch('Solid'),
  sidebarWidth: z.number().int().min(180).max(320).catch(248),
  headerStyle: z.enum(choices.headerStyle).catch('Standard'),
  contentWidth: z.enum(choices.contentWidth).catch('Centered'),
  customWidth: z.number().int().min(720).max(1920).catch(1240),
  spacing: z.enum(choices.spacing).catch('Normal'),
  scrollbar: z.enum(choices.scrollbar).catch('Thin'),
  breadcrumbs: z.boolean().catch(true),
  showCalculator: z.boolean().catch(true),
  showRecent: z.boolean().catch(true),
  showSplit: z.boolean().catch(true),
  showLock: z.boolean().catch(true),
  stickyHeader: z.boolean().catch(true),
  dashboardBuilder: z.boolean().catch(true),
  dashboardLayouts: z.boolean().catch(true),
  dashboardArrange: z.boolean().catch(true),
  dashboardKpis: z.boolean().catch(true),
  dashboardCompare: z.boolean().catch(true),
  dashboardCharts: z.boolean().catch(true),
  dashboardReports: z.boolean().catch(true),
  dashboardBranches: z.boolean().catch(true),
  dashboardTargets: z.boolean().catch(true),
  dashboardFullscreen: z.boolean().catch(true),
  customerSummary: z.boolean().catch(true),
  customerAlerts: z.boolean().catch(true),
  customerActions: z.boolean().catch(true),
  customerJewellery: z.boolean().catch(true),
  customerDocuments: z.boolean().catch(true),
  customerTimeline: z.boolean().catch(true),
  customerFollowUps: z.boolean().catch(true),
  customerNotes: z.boolean().catch(true),
  customerApprovals: z.boolean().catch(true),
  customerAudit: z.boolean().catch(true),
  experience: z.enum(choices.experience).catch('Standard'),
  contextHelp: z.boolean().catch(true),
  personalTools: z.boolean().catch(true),
  dailyChecklist: z.boolean().catch(true),
  rowSize: z.enum(choices.rowSize).catch('Auto'),
  headerCase: z.enum(choices.headerCase).catch('Uppercase'),
  tableFont: z.enum(choices.tableFont).catch('Auto'),
  padding: z.enum(choices.padding).catch('Normal'),
  alignNumbers: z.enum(choices.alignNumbers).catch('Right'),
  headerTone: z.enum(choices.headerTone).catch('Default'),
  headerColor: color.catch('#263951'),
  stripes: z.boolean().catch(true),
  verticalLines: z.boolean().catch(false),
  horizontalLines: z.boolean().catch(true),
  stickyColumns: z.boolean().catch(true),
  rowHover: z.boolean().catch(true),
  highlightTotals: z.boolean().catch(true),
  selectionColor: color.nullable().catch(null),
  negativeColor: color.nullable().catch(null),
})
export type WorkspaceOptions = z.infer<typeof optionSchema>
export const defaults = optionSchema.parse({})
export const workspaceSchema = optionSchema.catch(defaults)

export function rowHeight({ options, density }: Preferences) {
  return {
    Auto: options.experience === 'Expert' ? 36 : density === 'Compact' ? 40 : 48,
    Compact: 36,
    Standard: 44,
    Comfortable: 52,
  }[options.rowSize]
}

export function applyWorkspace(root: HTMLElement, settings: Preferences) {
  const o = settings.options
  for (const [name, value] of Object.entries(o)) {
    if (typeof value === 'boolean' || name in choices) root.dataset[name] = String(value)
  }
  const shadow = {
    None: 'none',
    Soft: '0 2px 5px #1128430a',
    Medium: '0 5px 16px #081b3214',
    Elevated: '0 10px 28px #081b3226',
  }[o.shadow]
  const radius = { Sharp: 0, Subtle: 8, Rounded: 12, Soft: 18 }[o.radius]
  const vars = {
    '--radius': radius + 'px',
    '--panel-radius': radius * 1.4 + 'px',
    '--panel-shadow': shadow,
    '--ui-stroke': { Thin: '1.4', Regular: '1.9', Bold: '2.5' }[o.iconWeight],
    '--ui-weight': { Regular: '400', Medium: '500', Semibold: '600' }[o.weight],
    '--tracking-ui': { Tight: '-0.018em', Normal: 'normal', Relaxed: '0.025em' }[
      o.tracking
    ],
    '--ui-speed': { Off: '0ms', Fast: '140ms', Normal: '240ms', Slow: '420ms' }[o.speed],
    '--nav-width': o.sidebarWidth + 'px',
    '--content-limit': {
      Centered: '1560px',
      'Full width': '100%',
      Custom: o.customWidth + 'px',
    }[o.contentWidth],
    '--table-header-case': {
      Uppercase: 'uppercase',
      Original: 'none',
      Lowercase: 'lowercase',
    }[o.headerCase],
    '--table-size': {
      Small: 'var(--text-2xs)',
      Standard: 'var(--text-xs)',
      Large: 'var(--text-base)',
      Auto: 'var(--text-sm)',
    }[o.tableFont],
    '--table-pad': { Tight: '6px', Normal: '12px', Roomy: '18px' }[o.padding],
    '--table-row': rowHeight(settings) + 'px',
    '--number-align': o.alignNumbers.toLowerCase(),
    '--table-head': {
      Default: 'var(--muted)',
      Muted: 'color-mix(in srgb,var(--foreground) 11%,var(--card))',
      Brand: 'var(--primary)',
      Custom: o.headerColor,
    }[o.headerTone],
    '--table-head-text':
      o.headerTone === 'Custom'
        ? foreground(o.headerColor)
        : o.headerTone === 'Brand'
          ? 'var(--primary-foreground)'
          : 'var(--muted-foreground)',
    '--selected-ink': o.selectionColor ?? 'var(--brand-ink)',
    '--negative-ink': o.negativeColor ?? 'var(--destructive)',
  }
  for (const [name, value] of Object.entries(vars)) root.style.setProperty(name, value)
}
