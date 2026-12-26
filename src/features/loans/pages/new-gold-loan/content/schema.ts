import { z } from 'zod'
import Decimal from 'decimal.js'
import { netWeight } from '@/components/business/format'
import { items, purities, paymentModes } from '../constants/options'
import type { FieldRule } from '@/features/smart-form/types'

const piece = z.object({
  item: z.enum(items),
  purity: z.enum(purities),
  gross: z.string(),
  deduction: z.string(),
})
export const draftSchema = piece.extend({
  customer: z.string(),
  date: z.string(),
  amount: z.string(),
  rate: z.string(),
  notes: z.string(),
  payment: z.enum(paymentModes),
  reference: z.string(),
  pieces: z.array(piece),
})
export type Entry = z.infer<typeof draftSchema>
export const initialPiece = {
  item: items[0],
  purity: purities[0],
  gross: '',
  deduction: '0',
}
export function initial(customer: string): Entry {
  return {
    ...initialPiece,
    customer,
    gross: '19.500',
    deduction: '1.150',
    amount: '82500',
    payment: paymentModes[0],
    date: '2026-06-12',
    rate: '1.5',
    notes: '',
    reference: '',
    pieces: [],
  }
}
export const weight = /^\d{1,10}(\.\d{1,3})?$/
export const amount = /^\d{1,15}(\.\d{1,2})?$/
export function totalWeight(entry: Entry) {
  let total = new Decimal(0)
  for (const part of [entry, ...entry.pieces]) {
    if (!weight.test(part.gross) || !weight.test(part.deduction)) return null
    const net = netWeight(part.gross, part.deduction)
    if (net === null) return null
    total = total.plus(net)
  }
  return total.toString()
}
export const needsReference = (entry: Entry) => entry.payment !== 'Cash'
export const validation = draftSchema.superRefine((entry, ctx) => {
  const issue = (path: (string | number)[], message: string) =>
    ctx.addIssue({ code: 'custom', path, message })
  if (!entry.customer) issue(['customer'], 'Select a customer.')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) issue(['date'], 'Choose a date.')
  if (!amount.test(entry.amount) || Number(entry.amount) <= 0)
    issue(['amount'], 'Enter a positive amount with up to two decimals.')
  if (!/^\d{1,5}(\.\d{1,4})?$/.test(entry.rate))
    issue(['rate'], 'Enter a non-negative percentage with up to four decimals.')
  if (needsReference(entry) && !entry.reference.trim())
    issue(['reference'], 'Enter the payment reference.')
  ;[entry, ...entry.pieces].forEach((row, i) => {
    const prefix = i ? ['pieces', i - 1] : []
    for (const key of ['gross', 'deduction'] as const)
      if (!weight.test(row[key]))
        issue([...prefix, key], 'Use up to three decimal places.')
    if (weight.test(row.gross) && weight.test(row.deduction)) {
      const net = netWeight(row.gross, row.deduction)
      if (net === null)
        issue([...prefix, 'deduction'], 'Deduction cannot exceed gross weight.')
      else if (Number(net) === 0)
        issue([...prefix, 'gross'], 'Net weight must be positive.')
    }
  })
})
const client = 'Customer & date',
  gold = 'Jewellery details',
  terms = 'Loan terms'
export const fields = {
  customer: { label: 'Customer', section: client },
  date: { label: 'Loan date', section: client },
  item: { label: 'Jewellery', section: gold },
  purity: { label: 'Purity', section: gold },
  gross: { label: 'Gross weight', section: gold },
  deduction: { label: 'Deduction', section: gold },
  amount: { label: 'Loan amount', section: terms },
  rate: {
    label: 'Interest rate',
    section: terms,
    roles: ['Branch manager', 'Administrator'],
  },
  payment: { label: 'Payment mode', section: terms },
  reference: { label: 'Payment reference', section: terms, visible: needsReference },
  notes: { label: 'Notes', section: terms, required: false, wide: true },
} satisfies Record<Exclude<keyof Entry, 'pieces'>, FieldRule<Entry>>
export const keys = Object.keys(fields) as (keyof typeof fields)[]
export const sections = [client, gold, terms]
