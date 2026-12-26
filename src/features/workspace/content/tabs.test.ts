import { it, expect } from 'vitest'
import { branches } from '@/app/demo'
import { closeTargets, recordFor, recordId, reorder } from './tabs'
import type { Tab } from '../types'

const tabs: Tab[] = [
  { id: '/', pinned: true },
  { id: '/loans', pinned: false },
  { id: '/customers', pinned: false },
  { id: '/ledger', pinned: false },
]
it('keeps pinned tabs while closing a selection', () => {
  expect(closeTargets(tabs, '/', 'one')).toEqual([])
  expect(closeTargets(tabs, '/customers', 'others')).toEqual(['/loans', '/ledger'])
  expect(closeTargets(tabs, '/loans', 'right')).toEqual(['/customers', '/ledger'])
  expect(closeTargets(tabs, '/tasks', 'others')).toEqual([])
})
it('keeps the pinned group separate while reordering', () => {
  expect(reorder(tabs, '/customers', '/')).toBe(tabs)
  expect(reorder(tabs, '/ledger', '/loans').map((t) => t.id)).toEqual([
    '/',
    '/ledger',
    '/loans',
    '/customers',
  ])
})
it('only resolves a record in the current branch', () => {
  const loan = branches[0].loans[0]
  expect(recordFor(recordId(loan.reference), branches[0])).toBe(loan)
  expect(recordFor(recordId(loan.reference), branches[1])).toBeUndefined()
})
