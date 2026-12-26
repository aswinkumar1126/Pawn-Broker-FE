import { describe, expect, it } from 'vitest'
import { branches } from '@/app/demo'
import { displayDefaults } from '@/features/settings/pages/appearance/constants/display'
import { makeDisplay } from '@/features/settings/pages/appearance/content/display'
import { samples } from '@/features/approvals/pages/desk/content/workflow'
import { alertsFor, duplicates, identityOf } from './alerts'
import { balanceOf } from './balance'
import { addMonths, daysUntil, monthsBetween } from './dates'
import { buildProfile, unposted } from './profile'
import { seed } from './samples'
import { statementOf } from './statement'
import { groupByDay, timelineOf } from './timeline'
import { transactionsOf } from './transactions'

const branch = branches[0]
const now = Date.parse('2026-12-25T10:00:00+05:30')
const format = makeDisplay(displayDefaults)
const requests = samples(branch, now).requests
const profileOf = (i: number, at = now) =>
  buildProfile(branch, branch.loans[i], seed(branch, branch.loans[i]), requests, at)
const known = branch.loans.map((loan) => {
  const record = seed(branch, loan)
  return {
    id: loan.customer.id,
    details: record.details,
    identity: identityOf({ record }),
  }
})

describe('dates', () => {
  it('keeps the last day of short months', () => {
    expect(addMonths('2026-01-31T06:00:00Z', 1)).toBe('2026-02-28T06:00:00.000Z')
    expect(
      monthsBetween('2026-01-08T05:30:00Z', Date.parse('2026-02-08T05:00:00Z')),
    ).toBe(0)
    expect(
      monthsBetween('2026-01-08T05:30:00Z', Date.parse('2026-02-08T05:30:00Z')),
    ).toBe(1)
  })
  it('counts calendar days in India', () => {
    expect(daysUntil('2026-12-26T00:10:00+05:30', now)).toBe(1)
  })
})

describe('balances', () => {
  it('charges interest on the principal left at the start of each month', () => {
    const [holding] = profileOf(0).holdings
    const { payments, ...rest } = holding
    // 82,500 for 6 months, then 72,500 for 5 months at 1.5% a month.
    const unpaid = { ...rest, payments: payments.filter((p) => p.principal) }
    expect(balanceOf(unpaid, now)).toMatchObject({
      principal: 72500,
      accrued: 12862.5,
      interest: 12862.5,
      total: 85362.5,
    })
    expect(balanceOf(holding, now)).toMatchObject({ interest: 0, total: 72500 })
  })
  it('leaves the unpaid months due on overdue loans', () => {
    // 1,49,000 at 1.5% is 2,235 a month. 11 months passed and 2 were paid.
    expect(profileOf(3).totals).toMatchObject({ interest: 20115, total: 169115 })
  })
  it('owes nothing on closed or pending loans', () => {
    expect(profileOf(4).totals.total).toBe(0)
    expect(profileOf(1).totals.total).toBe(0)
  })
  it('agrees with the statement', () => {
    const profile = profileOf(0)
    const rows = statementOf(profile).rows.map((r) => r.cells)
    const paidOut = rows.reduce((sum, r) => sum + Number(r[6]), 0)
    const repaid = profile.holdings
      .flatMap((h) => h.payments)
      .reduce((sum, p) => sum + p.principal, 0)
    expect(paidOut - repaid).toBe(profile.totals.principal)
    expect(rows).toHaveLength(transactionsOf(profile).length)
  })
})

it('finds each kind of alert', () => {
  const titles = (i: number) =>
    alertsFor(profileOf(i), known, now, format).map((a) => a.title)
  expect(titles(3)).toEqual([
    'Overdue payment on GL-2045',
    'Commitment not fulfilled',
    'Address proof expired 25 days ago',
    'GL-2045 matures in 14 days',
  ])
  expect(titles(1)).toEqual(['Missing address proof', '1 request waiting for approval'])
  expect(titles(0)).toEqual([
    'GL-2048 matures in 14 days',
    'Address proof expires in 26 days',
    'Possible duplicate of C-112',
    'Important remark',
  ])
})
it('compares phone and name when details change', () => {
  const me = { ...known[2], details: { ...known[2].details, label: ' ravi KUMAR ' } }
  expect(duplicates(me, known)).toEqual([{ id: known[3].id, reason: 'name' }])
})
it('hides private text in alerts and the timeline', () => {
  const settings = { ...displayDefaults, privacy: true }
  const profile = profileOf(0)
  const output = JSON.stringify([
    alertsFor(profile, known, now, makeDisplay(settings), true),
    timelineOf(profile, [], makeDisplay(settings), true),
  ])
  for (const secret of ['Hand over', 'proof.pdf', '82,500', 'Branch visit'])
    expect(output).not.toContain(secret)
})
it('groups the timeline by day, newest first, without repeating a logged request', () => {
  const profile = profileOf(1)
  const activity = {
    id: 'a',
    entryId: 'GL-2047',
    title: 'Copy of the request',
    reference: 'GL-2047',
    author: 'Arun',
    date: '2026-12-25T09:00:00+05:30',
  }
  const events = timelineOf(
    profile,
    [activity, { ...activity, id: 'b', entryId: undefined, title: 'Called' }],
    format,
  )
  expect(events.map((e) => e.title)).not.toContain('Copy of the request')
  const groups = groupByDay(events, now)
  expect(groups[0]).toMatchObject({ label: 'Today', events: [{ title: 'Called' }] })
  expect(groups[1].label).toBe('Yesterday')
  expect(groups[2].label).toBe('8 January 2026')
})
it('counts requests that are not posted to the balance', () => {
  const profile = profileOf(0)
  const base = {
    ...requests[0],
    versions: [{ amount: '1200.50', name: '', details: {} }],
  }
  const extra = [
    { ...base, kind: 'Interest payment' as const },
    { ...base, kind: 'Repayment' as const, status: 'Rejected' as const },
    { ...base, kind: 'Renewal' as const },
  ]
  expect(unposted({ ...profile, requests: extra })).toBe(1200.5)
})
