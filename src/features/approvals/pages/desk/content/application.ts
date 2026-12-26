import {
  fields,
  keys,
  needsReference,
  totalWeight,
  type Entry,
} from '@/features/loans/pages/new-gold-loan/content/schema'
import type { Snapshot } from '../types'
export function application(entry: Entry, name: string): Snapshot {
  const details: Record<string, string> = {}
  for (const key of keys) {
    if (key === 'amount' || (key === 'reference' && !needsReference(entry))) continue
    details[fields[key].label] = entry[key]
  }
  entry.pieces.forEach((piece, i) => {
    details['Item ' + (i + 2)] =
      piece.item +
      ' · ' +
      piece.purity +
      ' · ' +
      piece.gross +
      ' − ' +
      piece.deduction +
      ' gm'
  })
  details['Net weight'] = totalWeight(entry) + ' gm'
  return { name, amount: entry.amount, details }
}
