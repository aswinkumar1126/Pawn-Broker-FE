import type { Activity } from '@/app/activity'
import { people } from '@/features/approvals/pages/desk/constants/options'
import { latest } from '@/features/approvals/pages/desk/content/workflow'
import type { makeDisplay } from '@/features/settings/pages/appearance/content/display'
import { weightUnit } from '@/lib/weight'
import type { TabName } from '../constants/options'
import type { Profile } from '../types'
import { dateOf, noon } from './dates'

export const eventKinds = [
  'Loans',
  'Payments',
  'Approvals',
  'Documents',
  'Follow-ups',
  'Notes',
  'Changes',
] as const
export type EventKind = (typeof eventKinds)[number]
export type TimelineEvent = {
  id: string
  at: string
  kind: EventKind
  title: string
  summary: string
  /** Connected activity shown when the event is expanded. */
  steps: string[]
  by?: string
  loan?: string
  receipt?: string
  tab?: TabName
}

export function timelineOf(
  profile: Profile,
  activity: Activity[],
  format: ReturnType<typeof makeDisplay>,
  privacy = false,
): TimelineEvent[] {
  const { record, holdings, requests, customer } = profile
  const hidden = 'Hidden in privacy mode'
  const events: TimelineEvent[] = []
  for (const { loan, state, opened, closed, payments, pieces, past } of holdings) {
    const reference = loan.reference
    const pending = state === 'Pending'
    events.push({
      id: 'loan-' + reference,
      at: opened,
      kind: 'Loans',
      title: pending ? 'Gold loan requested' : 'Gold loan created',
      summary: reference + ' · ' + format.money(loan.amount),
      steps: [
        ...pieces
          .slice(0, 4)
          .map(
            (p) =>
              'Jewellery · ' +
              p.quantity +
              ' ' +
              p.item +
              ' ' +
              p.purity +
              ' · ' +
              format.weight(p.weight) +
              ' ' +
              weightUnit,
          ),
        ...(pieces.length > 4 ? [pieces.length - 4 + ' more jewellery lines'] : []),
        'Packet · ' + loan.packet,
        pending ? 'Waiting for approval' : 'Approved by Branch manager',
      ],
      loan: past ? undefined : reference,
      tab: 'loans',
    })
    for (const payment of payments)
      events.push({
        id: payment.id,
        at: payment.at,
        kind: 'Payments',
        title:
          payment.kind === 'Interest payment'
            ? 'Interest payment received'
            : payment.kind === 'Repayment'
              ? 'Partial repayment received'
              : 'Loan settled and jewellery returned',
        summary:
          format.money(payment.interest + payment.principal) + ' · ' + payment.mode,
        steps: [
          'Loan · ' + reference,
          'Interest · ' + format.money(payment.interest),
          'Principal · ' + format.money(payment.principal),
          'Receipt · ' + payment.reference,
        ],
        receipt: payment.id,
        loan: past ? undefined : reference,
      })
    if (closed)
      events.push({
        id: 'closed-' + reference,
        at: closed,
        kind: 'Loans',
        title: state === 'Redeemed' ? 'Loan redeemed' : 'Loan closed',
        summary: reference,
        steps: ['Opened · ' + format.day(opened), 'Closed · ' + format.day(closed)],
        loan: past ? undefined : reference,
        tab: 'loans',
      })
    if (state === 'Overdue')
      events.push({
        id: 'overdue-' + reference,
        at: '2026-04-12T09:00:00+05:30',
        kind: 'Loans',
        title: 'Loan marked overdue',
        summary: reference,
        steps: ['No interest payment after March 2026'],
        loan: reference,
        tab: 'loans',
      })
  }
  for (const request of requests) {
    const last = request.history[request.history.length - 1]
    events.push({
      id: 'request-' + request.id,
      at: new Date(last.at).toISOString(),
      kind: 'Approvals',
      title:
        request.kind +
        ' ' +
        (request.status === 'Pending'
          ? 'waiting for approval'
          : request.status.toLowerCase()),
      summary: request.reference + ' · ' + format.money(latest(request).amount),
      steps: request.history.map(
        (step) =>
          step.action +
          ' · ' +
          people[step.by].name +
          (step.note ? ' · ' + (privacy ? hidden : step.note) : ''),
      ),
      tab: 'approvals',
    })
  }
  for (const item of record.documents)
    events.push({
      id: item.id,
      at: item.at,
      kind: 'Documents',
      title: item.type + ' added',
      summary: privacy ? hidden : item.name,
      steps: item.expires ? ['Valid until ' + format.day(noon(item.expires))] : [],
      by: item.by,
      tab: 'documents',
    })
  for (const item of record.followUps) {
    const steps = [
      item.kind + ' for ' + format.day(noon(item.date)) + (item.time && ', ' + item.time),
      ...(item.amount ? ['Amount · ' + format.money(Number(item.amount))] : []),
      ...(item.loan ? ['Loan · ' + item.loan] : []),
    ]
    const summary = privacy ? hidden : item.title
    events.push({
      id: item.id,
      at: item.at,
      kind: 'Follow-ups',
      title: item.kind + ' scheduled',
      summary,
      steps,
      by: item.by,
      tab: 'followups',
    })
    if (item.done)
      events.push({
        id: item.id + '-done',
        at: item.done,
        kind: 'Follow-ups',
        title: item.kind + ' completed',
        summary,
        steps,
        tab: 'followups',
      })
  }
  for (const item of record.notes)
    events.push({
      id: item.id,
      at: item.at,
      kind: 'Notes',
      title: item.important ? 'Important remark added' : 'Note added',
      summary: privacy ? hidden : item.text,
      steps: [],
      by: item.by,
      tab: 'notes',
    })
  for (const item of record.changes) {
    if (item.covered) continue
    events.push({
      id: item.id,
      at: item.at,
      kind: 'Changes',
      title: item.title,
      summary: item.after ? (privacy ? hidden : item.after) : '',
      steps: item.before && !privacy ? ['Before · ' + item.before] : [],
      by: item.by,
      tab: 'audit',
    })
  }
  if (customer.mobileStatus === 'Verified')
    events.push({
      id: 'mobile',
      at: '2026-01-08T09:50:00+05:30',
      kind: 'Changes',
      title: 'Mobile number verified',
      summary: format.phone(customer.phone),
      steps: [],
      tab: 'overview',
    })
  const loans = new Set(holdings.map((h) => h.loan.reference))
  const covered = new Set(requests.map((r) => r.id))
  for (const item of activity)
    if (loans.has(item.reference) && !(item.entryId && covered.has(item.entryId)))
      events.push({
        id: item.id,
        at: item.date,
        kind: item.file ? 'Documents' : item.action ? 'Payments' : 'Notes',
        title: item.title,
        summary: item.note
          ? privacy
            ? hidden
            : item.note
          : item.amount
            ? format.money(item.amount)
            : item.reference,
        steps: ['Loan · ' + item.reference],
        by: item.author,
        loan: item.reference,
      })
  return events.sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
}

const long = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})
export function groupByDay(events: TimelineEvent[], now: number) {
  const groups: { label: string; events: TimelineEvent[] }[] = []
  const today = dateOf(now)
  const yesterday = dateOf(now - 86400000)
  for (const event of events) {
    const date = dateOf(event.at)
    const label =
      date === today
        ? 'Today'
        : date === yesterday
          ? 'Yesterday'
          : long.format(new Date(event.at))
    const last = groups[groups.length - 1]
    if (last?.label === label) last.events.push(event)
    else groups.push({ label, events: [event] })
  }
  return groups
}
