import {
  paymentModes,
  type PaymentKind,
} from '@/features/customers/pages/profile/constants/options'

const kinds: Record<string, PaymentKind> = {
  int: 'Interest payment',
  interest: 'Interest payment',
  pay: 'Repayment',
  repay: 'Repayment',
  redeem: 'Redemption',
  release: 'Redemption',
  renew: 'Renewal',
}
const modes: Record<string, (typeof paymentModes)[number]> = {
  cash: 'Cash',
  upi: 'UPI',
  bank: 'Bank transfer',
}
export type QuickEntry = {
  loan: string
  kind: PaymentKind
  amount?: string
  mode?: string
}
/** Reads entries such as "2048 int 1200 upi". The order of the words does not matter. */
export function parseEntry(text: string, loans: string[]): QuickEntry | string {
  let loan: string | undefined
  let kind: PaymentKind | undefined
  let amount: string | undefined
  let mode: string | undefined
  for (const word of text.trim().toLowerCase().split(/\s+/)) {
    const reference = loans.find(
      (l) => l.toLowerCase() === word || l.toLowerCase() === 'gl-' + word,
    )
    if (kinds[word]) kind = kinds[word]
    else if (modes[word]) mode = modes[word]
    else if (!loan && reference) loan = reference
    else if (!amount && /^\d{1,12}(\.\d{1,2})?$/.test(word)) amount = word
    else return 'Not understood: ' + word
  }
  if (!loan) return 'Add an open loan number, for example 2048.'
  if (!kind) return 'Add int, repay, redeem or renew.'
  return { loan, kind, amount, mode }
}
