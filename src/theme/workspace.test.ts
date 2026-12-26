import { describe, expect, it } from 'vitest'
import { defaultPreferences } from './presets'
import { defaults, rowHeight, workspaceSchema } from './workspace'

describe('workspace preferences', () => {
  it('loads older themes without workspace options', () => {
    expect(workspaceSchema.parse(undefined)).toEqual(defaults)
  })

  it('repairs invalid fields while keeping valid customizations', () => {
    expect(
      workspaceSchema.parse({
        sidebarWidth: 900,
        headerColor: 'invalid',
        customWidth: 1200,
        radius: 'Soft',
        stickyColumns: false,
      }),
    ).toEqual({ ...defaults, customWidth: 1200, radius: 'Soft', stickyColumns: false })
  })

  it('follows density until a row height is selected', () => {
    const compact = { ...defaultPreferences, density: 'Compact' as const }
    expect(rowHeight(compact)).toBe(40)
    expect(
      rowHeight({ ...compact, options: { ...defaults, rowSize: 'Comfortable' } }),
    ).toBe(52)
  })
})
