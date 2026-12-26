import { expect, test } from 'vitest'
import { decide, routeFor, submit, overdue, eligible, latest } from './workflow'
import { defaults, hour } from '../constants/options'
import type { Book, Request } from '../types'

const base: Book = { rules: defaults, requests: [] }
function make(id: string, amount: string) {
  return submit(
    base,
    'maker',
    { id, reference: id, kind: 'Repayment' },
    { name: 'Customer', amount, details: {} },
    100,
  )
}
function book(...requests: Request[]): Book {
  return { ...base, requests }
}

test('routing includes exact thresholds and honors enabled levels', () => {
  expect(routeFor('99999.99', defaults)).toEqual(['checker'])
  expect(routeFor('100000', defaults)).toEqual(['checker', 'senior'])
  expect(routeFor('500000.00', defaults)).toEqual(['checker', 'senior', 'head'])
  expect(routeFor('500000', { ...defaults, levels: 1 })).toEqual(['checker'])
  expect(() => routeFor('0', defaults)).toThrow()
})

test('self approval, skipping levels, stale requests and mixed bulk actions fail', () => {
  const r = make('A', '500000')
  expect(eligible({ ...r, maker: 'checker' }, 'checker')).toBe(false)
  expect(() => decide(book(r), 'maker', [r], 'Approve', '', 200)).toThrow()
  expect(() => decide(book(r), 'head', [r], 'Approve', '', 200)).toThrow()
  const next = decide(book(r), 'checker', [r], 'Approve', '', 200).requests[0]
  const other = make('B', '100')
  expect(() =>
    decide(book(next, other), 'checker', [other, next], 'Approve', '', 300),
  ).toThrow()
  expect(() => decide(book(next), 'checker', [r], 'Approve', '', 300)).toThrow()
  expect(other.status).toBe('Pending')
})
test('corrections retain original values and restart the approval path', () => {
  const r = make('A', '100000')
  const checked = decide(book(r), 'checker', [r], 'Approve', '', 200)
  const back = decide(
    checked,
    'senior',
    checked.requests,
    'Send back',
    'Correct the amount',
    300,
  )
  expect(() => submit(back, 'checker', r, latest(r), 400)).toThrow()
  const updated = submit(back, 'maker', r, { ...latest(r), amount: '90000' }, 400)
  expect(updated.step).toBe(0)
  expect(updated.route).toEqual(['checker'])
  expect(updated.versions.map((v) => v.amount)).toEqual(['100000', '90000'])
  expect(updated.history.map((e) => e.action)).toEqual([
    'Submitted',
    'Approved',
    'Returned',
    'Resubmitted',
  ])
})
test('reasons are required and reminders reset at each level', () => {
  const r = make('A', '100000')
  for (const action of ['Reject', 'Send back'] as const)
    expect(() => decide(book(r), 'checker', [r], action, '   ', 200)).toThrow()
  expect(overdue(r, 100 + 24 * hour)).toBe(true)
  const next = decide(book(r), 'checker', [r], 'Approve', '', 100 + 24 * hour).requests[0]
  expect(overdue(next, 100 + 24 * hour)).toBe(false)
  const closed = decide(
    book(next),
    'senior',
    [next],
    'Reject',
    'Missing detail',
    110 + 24 * hour,
  )
  expect(overdue(closed.requests[0], 100 * hour)).toBe(false)
  expect(() => submit(closed, 'maker', r, latest(r), 500)).toThrow()
})
