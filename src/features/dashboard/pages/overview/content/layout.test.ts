import { test, expect } from 'vitest'
import { defaults } from '@/theme/workspace'
import { createLayout, visibleItems, resize, sizeOf, nearestSpan, move } from './layout'
import { period, matchingLoans, delta } from './series'
import { branches } from '@/app/demo'
import { librarySchema } from '../types'

test('comparison uses distinct adjacent periods and rupee amounts', () => {
  const data = period(0, 6)
  expect(data.current).toEqual({ disbursed: 18400000, collected: 12500000 })
  expect(delta(data.current.disbursed, data.prior.disbursed)).toBe('+60.0%')
  expect(period(0, 12).priorLabel).toBe('Jan – Dec 2025')
  expect(period(1, 3).priorLabel).toBe('Jul – Sep 2026')
  expect(matchingLoans(branches[0].loans, 'Loan portfolio')).toHaveLength(8)
})
test('widget restrictions preserve layouts and fall back if every widget is hidden', () => {
  const layout = createLayout('Targets', ['Targets'])
  expect(visibleItems(layout, { ...defaults, dashboardTargets: false })).toEqual([
    'Portfolio',
  ])
  expect(visibleItems(layout, defaults)).toEqual(['Targets'])
  const other = resize(layout, 'Targets', { span: nearestSpan(7.8), height: 440 })
  expect(sizeOf(other, 'Targets').span).toBe(8)
  expect(sizeOf(layout, 'Targets').span).toBe(6)
  expect(move([1, 2, 3], 0, 2)).toEqual([2, 3, 1])
})
test('saved dashboards require unique names and a real active layout', () => {
  const layout = createLayout('Daily')
  expect(librarySchema.safeParse({ active: 'Invalid', layouts: [layout] }).success).toBe(
    false,
  )
  expect(
    librarySchema.safeParse({ active: 'Daily', layouts: [layout, layout] }).success,
  ).toBe(false)
  expect(librarySchema.safeParse({ active: 'Daily', layouts: [layout] }).success).toBe(
    true,
  )
})
