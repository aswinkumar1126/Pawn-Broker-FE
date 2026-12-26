import type { makeDisplay } from '@/features/settings/pages/appearance/content/display'
import { sample, type Dialog, type TabName } from '../constants/options'
import type { Details, Profile } from '../types'
import { balanceOf } from './balance'
import { daysUntil, monthsBetween, noon } from './dates'

export type Alert = {
  id: string
  tone: 'danger' | 'warning' | 'info'
  title: string
  detail: string
  tab: TabName
  dialog?: Dialog
  action: string
}
export type Known = { id: string; details: Details; identity: string }
type Format = ReturnType<typeof makeDisplay>

export const identityOf = (profile: Pick<Profile, 'record'>) =>
  profile.record.documents.find((d) => d.type === 'Identity proof')?.number ?? ''

const digits = (phone: string) => phone.replace(/\D/g, '')
export function duplicates(me: Known, others: Known[]) {
  return others.flatMap((other) => {
    if (other.id === me.id) return []
    const same = []
    if (me.identity && me.identity === other.identity) same.push('identity number')
    if (digits(me.details.phone) === digits(other.details.phone)) same.push('phone')
    if (
      me.details.label.trim().toLowerCase() === other.details.label.trim().toLowerCase()
    )
      same.push('name')
    return same.length ? [{ id: other.id, reason: same.join(', ') }] : []
  })
}

const plural = (count: number, word: string) =>
  count + ' ' + word + (count === 1 ? '' : 's')
const when = (days: number) =>
  days === 0
    ? 'today'
    : days > 0
      ? 'in ' + plural(days, 'day')
      : plural(-days, 'day') + ' ago'

export function missingDocuments({ record }: Pick<Profile, 'record'>) {
  return sample.required.filter((type) => !record.documents.some((d) => d.type === type))
}

export function alertsFor(
  profile: Profile,
  known: Known[],
  now: number,
  format: Format,
  privacy = false,
): Alert[] {
  const { record, open, requests, customer } = profile
  const alerts: Alert[] = []
  for (const holding of open) {
    const { reference } = holding.loan
    const balance = balanceOf(holding, now)
    if (holding.state === 'Overdue')
      alerts.push({
        id: 'overdue-' + reference,
        tone: 'danger',
        title: 'Overdue payment on ' + reference,
        detail:
          format.money(balance.interest) +
          ' interest unpaid after ' +
          plural(monthsBetween(holding.opened, now), 'month'),
        tab: 'transactions',
        dialog: 'Interest payment',
        action: 'Collect interest',
      })
    const days = daysUntil(holding.maturity, now)
    if (days <= sample.maturityDays)
      alerts.push({
        id: 'maturity-' + reference,
        tone: days < 0 ? 'danger' : 'warning',
        title: reference + (days < 0 ? ' passed maturity' : ' matures ' + when(days)),
        detail:
          'Maturity ' +
          format.day(holding.maturity) +
          ' · ' +
          format.money(balance.total) +
          ' to settle',
        tab: 'loans',
        dialog: 'Renewal',
        action: 'Renew loan',
      })
  }
  for (const item of record.followUps) {
    const days = daysUntil(noon(item.date), now)
    if (item.done || days > 0 || (item.kind !== 'Commitment' && days < 0)) continue
    alerts.push({
      id: 'follow-' + item.id,
      tone: item.kind === 'Commitment' && days < 0 ? 'danger' : 'info',
      title:
        item.kind === 'Commitment' && days < 0
          ? 'Commitment not fulfilled'
          : item.kind + ' due today',
      detail:
        (privacy ? 'Details hidden' : item.title) +
        (item.amount ? ' · ' + format.money(Number(item.amount)) : '') +
        ' · due ' +
        when(days),
      tab: 'followups',
      action: 'Open follow-ups',
    })
  }
  for (const type of missingDocuments(profile))
    alerts.push({
      id: 'missing-' + type,
      tone: 'warning',
      title: 'Missing ' + type.toLowerCase(),
      detail: 'Needed to complete the customer file',
      tab: 'documents',
      dialog: 'document',
      action: 'Upload',
    })
  for (const item of record.documents) {
    if (!item.expires) continue
    const days = daysUntil(noon(item.expires), now)
    if (days <= sample.documentDays)
      alerts.push({
        id: 'expiry-' + item.id,
        tone: days < 0 ? 'danger' : 'warning',
        title: item.type + (days < 0 ? ' expired ' : ' expires ') + when(days),
        detail: 'Valid until ' + format.day(noon(item.expires)),
        tab: 'documents',
        dialog: 'document',
        action: 'Upload new copy',
      })
  }
  const me = { id: customer.id, details: record.details, identity: identityOf(profile) }
  for (const match of duplicates(me, known))
    alerts.push({
      id: 'duplicate-' + match.id,
      tone: 'warning',
      title: 'Possible duplicate of ' + match.id,
      detail: 'Same ' + match.reason,
      tab: 'overview',
      dialog: 'compare',
      action: 'Compare',
    })
  const waiting = requests.filter(
    (r) => r.status === 'Pending' || r.status === 'Returned',
  )
  if (waiting.length)
    alerts.push({
      id: 'approvals',
      tone: 'info',
      title: plural(waiting.length, 'request') + ' waiting for approval',
      detail: waiting.map((r) => r.kind + ' ' + r.reference).join(', '),
      tab: 'approvals',
      action: 'View requests',
    })
  for (const item of record.notes)
    if (item.important)
      alerts.push({
        id: 'note-' + item.id,
        tone: 'info',
        title: 'Important remark',
        detail: privacy ? 'Hidden in privacy mode' : item.text,
        tab: 'notes',
        action: 'Open notes',
      })
  const order = { danger: 0, warning: 1, info: 2 }
  return alerts.sort((a, b) => order[a.tone] - order[b.tone])
}
