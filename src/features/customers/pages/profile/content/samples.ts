import Decimal from 'decimal.js'
import type { Branch, Loan } from '@/app/demo'
import { sample } from '../constants/options'
import type { CustomerRecord, Holding, Payment } from '../types'
import { monthInterest } from './balance'
import { addMonths, monthsBetween } from './dates'

// Synthetic history for the demo customers. Replace this file with API data.
const streets = ['Temple Street', 'Market Road', 'Lake View Road', 'Station Road']
const work = ['Teacher', 'Shop owner', 'Tailor', 'Driver', 'Nurse', 'Farmer']
const modes = ['UPI', 'Cash', 'Bank transfer']
const at = (date: string, time = '11:00') => date + 'T' + time + ':00+05:30'
const two = (n: number) => String(n).padStart(2, '0')

export function seed(branch: Branch, loan: Loan): CustomerRecord {
  const i = branch.loans.indexOf(loan)
  const { id, label, phone, kyc } = loan.customer
  // One pair in each branch shares an identity number to demonstrate the duplicate check.
  const identity = '•••• ' + (3100 + branch.index * 100 + (i === 8 ? 0 : i))
  const by = 'Meena Iyer'
  const document = {
    id: id + '-identity',
    type: 'Identity proof' as const,
    name: 'Identity proof.pdf',
    number: identity,
    at: at('2026-01-08', '09:40'),
    expires: '',
    by,
  }
  const documents: CustomerRecord['documents'] = [document]
  if (kyc === 'Verified')
    documents.push({
      ...document,
      id: id + '-address',
      type: 'Address proof',
      name: 'Address proof.pdf',
      number: '•••• ' + (7200 + i),
      expires: i % 4 === 0 ? '2027-01-20' : i % 4 === 3 ? '2026-11-30' : '2029-06-30',
    })
  if (i % 3 !== 2)
    documents.push({
      ...document,
      id: id + '-photo',
      type: 'Photograph',
      name: 'Customer photograph.jpg',
      number: '',
    })
  const followUps: CustomerRecord['followUps'] = []
  if (loan.status === 'Overdue')
    followUps.push({
      id: id + '-promise',
      kind: 'Commitment',
      title: 'Promised to pay the interest due',
      date: '2026-12-22',
      time: '16:00',
      amount: String(new Decimal(loan.amount).times(0.03).toNumber()),
      loan: loan.reference,
      at: at('2026-12-15', '12:20'),
      by,
    })
  else if (loan.status === 'Active')
    followUps.push({
      id: id + '-visit',
      kind: i % 2 ? 'Reminder' : 'Appointment',
      title: i % 2 ? 'Call about the coming due date' : 'Branch visit to discuss renewal',
      date: '2026-12-' + (28 + (i % 3)),
      time: '10:30',
      amount: '',
      loan: loan.reference,
      at: at('2026-12-10', '15:05'),
      by,
    })
  const notes: CustomerRecord['notes'] = [
    {
      id: id + '-note',
      text:
        i % 4 === 0
          ? 'Hand over the jewellery only to the customer in person.'
          : 'Prefers a phone call after 5 PM.',
      important: i % 4 === 0,
      pinned: i % 4 === 0,
      at: at('2026-01-08', '11:20'),
      by,
    },
  ]
  return {
    details: {
      label,
      phone,
      email: label.split(' ')[0].toLowerCase() + '@example.com',
      address: 12 + i + ', ' + streets[i % streets.length] + ', ' + branch.name,
      occupation: work[i % work.length],
    },
    documents,
    followUps,
    notes,
    changes: [
      {
        id: id + '-created',
        at: at('2026-01-08', '09:30'),
        by,
        title: 'Customer record created',
        before: '',
        after: '',
      },
    ],
    photos: {},
  }
}

export function customerDates(branch: Branch, loan: Loan) {
  const i = branch.loans.indexOf(loan)
  return {
    since: i % 3 === 0 ? at('2024-0' + (1 + (i % 8)) + '-12') : sample.opened,
    visited: at('2026-12-' + two(3 + i), '12:15'),
  }
}

function pieces(loan: Loan) {
  return (
    loan.jewellery ?? [
      { item: loan.item, quantity: 1, purity: loan.purity, weight: loan.weight },
    ]
  )
}

function current(loan: Loan, i: number, now: number): Holding {
  const months = sample.terms[i % sample.terms.length]
  const terms = {
    loan,
    opened: sample.opened,
    rate: sample.monthlyRate,
    payments: [] as Payment[],
  }
  const holding: Holding = {
    ...terms,
    state: loan.status,
    months,
    maturity: addMonths(sample.opened, months),
    pieces: pieces(loan),
    past: false,
  }
  if (loan.status === 'Pending') return holding
  const elapsed = monthsBetween(sample.opened, now)
  if (loan.status === 'Closed') {
    holding.closed = at('2026-03-25', '12:00')
    holding.payments = [
      {
        id: loan.reference + '-settled',
        at: holding.closed,
        kind: 'Redemption',
        mode: 'Cash',
        reference: 'RC-' + loan.reference.slice(3) + '-1',
        interest: monthInterest(terms, 1).times(2).toNumber(),
        principal: loan.amount,
      },
    ]
    return holding
  }
  if (i % 5 === 0)
    terms.payments.push({
      id: loan.reference + '-part',
      at: at('2026-06-18', '12:10'),
      kind: 'Repayment',
      mode: 'UPI',
      reference: 'RC-' + loan.reference.slice(3) + '-P',
      interest: 0,
      principal: 10000,
    })
  const partial = terms.payments.filter((p) => Date.parse(p.at) <= now)
  terms.payments = partial
  // Overdue customers stopped after two months. Some active customers owe the latest month.
  const covered = loan.status === 'Overdue' ? 2 : i % 2 ? elapsed - 1 : elapsed
  const interest = Array.from(
    { length: Math.min(covered, elapsed) },
    (_, index): Payment => ({
      id: loan.reference + '-' + (index + 1),
      at: new Date(
        Date.parse(addMonths(sample.opened, index + 1)) + (i % 3) * 3600000,
      ).toISOString(),
      kind: 'Interest payment',
      mode: modes[(i + index) % modes.length],
      reference: 'RC-' + loan.reference.slice(3) + '-' + (index + 1),
      interest: monthInterest(terms, index + 1).toNumber(),
      principal: 0,
    }),
  )
  holding.payments = [...interest, ...partial]
    .filter((p) => Date.parse(p.at) <= now)
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at))
  return holding
}

function past(loan: Loan, i: number, redeemed: boolean): Holding {
  const number = 1000 + Number(loan.reference.slice(3)) - 1900 + (redeemed ? 0 : 500)
  const opened = at(redeemed ? '2024-08-14' : '2025-02-11')
  const closed = at(redeemed ? '2025-01-20' : '2025-10-06', '15:30')
  const amount = 20000 + i * 1500
  const weight = 5 + i * 0.75
  const item = redeemed ? 'Ring' : 'Chain'
  return {
    state: redeemed ? 'Redeemed' : 'Closed',
    opened,
    closed,
    maturity: addMonths(opened, 12),
    months: 12,
    rate: sample.monthlyRate,
    past: true,
    pieces: [{ item, quantity: 1, purity: '22K', weight }],
    loan: {
      reference: 'GL-' + number,
      packet: 'PK-' + (number - 900),
      customer: loan.customer,
      amount,
      weight,
      item,
      purity: '22K',
      status: 'Closed',
    },
    payments: [
      {
        id: 'GL-' + number + '-settled',
        at: closed,
        kind: 'Redemption',
        mode: 'Cash',
        reference: 'RC-' + number,
        interest: new Decimal(amount)
          .times(sample.monthlyRate)
          .div(100)
          .times(monthsBetween(opened, Date.parse(closed)))
          .toNumber(),
        principal: amount,
      },
    ],
  }
}

export function sampleHoldings(branch: Branch, loan: Loan, now: number) {
  const i = branch.loans.indexOf(loan)
  const list = [current(loan, i, now)]
  if (i % 3 === 0) list.push(past(loan, i, true))
  if (i % 6 === 0) list.push(past(loan, i, false))
  return list
}
