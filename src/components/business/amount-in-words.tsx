import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { amountInWords } from './amount-words'

export function AmountInWords({ value }: { value: string }) {
  if (useDisplay().hideAmounts) return null
  const words = amountInWords(value)
  return words ? <p className="mt-2 text-xs leading-relaxed opacity-85">{words}</p> : null
}
