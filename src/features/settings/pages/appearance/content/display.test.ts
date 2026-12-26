import { expect, it } from 'vitest'
import { displayDefaults } from '../constants/display'
import { makeDisplay } from './display'
it('keeps decimal input precise and uses Indian grouping by default', () => {
  const format = makeDisplay(displayDefaults)
  expect(format.money('12345678901234567.89')).toBe('₹12,34,56,78,90,12,34,567.89')
  expect(format.money(-4500)).toBe('-₹4,500')
  expect(format.weight('18.3756')).toBe('18.376')
})
it('resolves midnight in the selected zone', () => {
  const instant = '2026-05-01T21:00:00Z'
  expect(makeDisplay(displayDefaults).day(instant)).toBe('02-05-2026')
  expect(
    makeDisplay({
      ...displayDefaults,
      date: 'YYYY-MM-DD',
      zone: 'UTC',
      clock: '24-hour',
    }).timestamp(instant),
  ).toBe('2026-05-01 · 21:00')
})
it('masks each field independently', () => {
  const format = makeDisplay({
    ...displayDefaults,
    privacy: true,
    weights: true,
    names: false,
  })
  expect(format.customer('Ananya')).toBe('Ananya')
  expect(format.phone('9876543210')).toBe('•••••• 3210')
  expect(format.money(500)).toBe('••••••')
  expect(format.weight(8)).toBe('••••••')
})
