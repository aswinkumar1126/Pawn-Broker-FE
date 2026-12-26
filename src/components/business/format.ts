import Decimal from 'decimal.js'

// Preserve decimal text for large values. Group only the integer part.
export function formatAmount(value: string, unit = '₹') {
  const [whole, fraction] = new Decimal(value).abs().toFixed(2).split('.')
  const sign = new Decimal(value).isNegative() ? '-' : ''
  return sign + unit + BigInt(whole).toLocaleString('en-IN') + '.' + fraction
}

export function netWeight(gross: string, deduction: string) {
  if (![gross, deduction].every((text) => /^\d+(\.\d+)?$/.test(text))) return null
  const result = new Decimal(gross).minus(deduction)
  return result.isNegative() ? null : result.toString()
}
