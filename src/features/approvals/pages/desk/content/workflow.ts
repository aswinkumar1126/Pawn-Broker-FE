import Decimal from 'decimal.js'
import { defaults, hour, reviewers } from '../constants/options'
import type { Book, Decision, Person, Policy, Request, Snapshot } from '../types'
import type { Branch } from '@/app/demo'

export function routeFor(amount: string, rules: Policy) {
  if (
    !/^\d{1,15}(\.\d{1,2})?$/.test(amount) ||
    !new Decimal(amount).isPositive() ||
    new Decimal(amount).isZero()
  )
    throw Error('Enter a positive amount with up to two decimals.')
  const thresholds = [0, rules.second, rules.third]
  return reviewers
    .slice(0, rules.levels)
    .filter((_, i) => new Decimal(amount).gte(thresholds[i]))
}
export function latest(item: Request) {
  return item.versions[item.versions.length - 1]
}
export function assigned(item: Request) {
  if (item.status === 'Returned') return item.maker
  if (item.status === 'Pending') return item.route[item.step]
}
export function eligible(item: Request, person: Person) {
  return item.status === 'Pending' && item.maker !== person && assigned(item) === person
}
export function overdue(item: Request, now: number) {
  return item.status === 'Pending' && item.due <= now
}

export function submit(
  book: Book,
  person: Person,
  input: Pick<Request, 'id' | 'reference' | 'kind'>,
  values: Snapshot,
  now: number,
  note = '',
): Request {
  const previous = book.requests.find((r) => r.id === input.id)
  if (
    person !== 'maker' ||
    (previous && (previous.maker !== person || previous.status !== 'Returned'))
  )
    throw Error('Only the maker can submit a new or returned request.')
  if (
    previous &&
    JSON.stringify(latest(previous)) === JSON.stringify(values) &&
    !note.trim()
  )
    throw Error('Make a correction or explain why you are resubmitting.')
  const versions = [...(previous?.versions ?? []), values]
  const event = {
    by: person,
    at: now,
    level: 0,
    version: versions.length,
    action: previous ? 'Resubmitted' : 'Submitted',
    note: note.trim(),
  }
  return {
    ...input,
    maker: person,
    status: 'Pending',
    step: 0,
    route: routeFor(values.amount, book.rules),
    hours: book.rules.hours,
    due: now + book.rules.hours * hour,
    versions,
    history: [...(previous?.history ?? []), event],
  }
}

export function decide(
  book: Book,
  person: Person,
  targets: Request[],
  action: Decision,
  remarks: string,
  now: number,
): Book {
  const ids = new Set(targets.map((t) => t.id))
  if (
    !targets.length ||
    ids.size !== targets.length ||
    targets.some((t) => !book.requests.includes(t) || !eligible(t, person))
  )
    throw Error(
      'The selection changed or is assigned to another checker. Refresh the selection.',
    )
  const note = remarks.trim()
  if (action !== 'Approve' && !note)
    throw Error('A reason is required for rejection or return.')
  return {
    ...book,
    requests: book.requests.map((r): Request => {
      if (!ids.has(r.id)) return r
      const approved = action === 'Approve'
      const final = r.step + 1 === r.route.length
      const status = !approved
        ? action === 'Reject'
          ? 'Rejected'
          : 'Returned'
        : final
          ? 'Approved'
          : 'Pending'
      const event = {
        by: person,
        at: now,
        level: r.step + 1,
        version: r.versions.length,
        action: approved ? 'Approved' : status,
        note,
      }
      return {
        ...r,
        status,
        step: r.step + (approved ? 1 : 0),
        history: [...r.history, event],
        due: now + r.hours * hour,
      }
    }),
  }
}

export function samples(branch: Branch, now: number): Book {
  const book: Book = { rules: defaults, requests: [] }
  book.requests = branch.loans
    .filter((l) => l.status === 'Pending')
    .map((loan, i) =>
      submit(
        book,
        'maker',
        { id: loan.reference, reference: loan.reference, kind: 'Loan review' },
        {
          name: loan.customer.label,
          amount: String(loan.amount),
          details: {
            Customer: loan.customer.id,
            Packet: loan.packet,
            Jewellery: loan.item + ' · ' + loan.purity,
            'Net weight': loan.weight + ' gm',
            KYC: loan.customer.kyc,
          },
        },
        now - (i ? 2 : 26) * hour,
      ),
    )
  return book
}
