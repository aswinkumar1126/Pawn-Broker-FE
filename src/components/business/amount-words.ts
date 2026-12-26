const units = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
]
const tens = [
  '',
  '',
  'twenty',
  'thirty',
  'forty',
  'fifty',
  'sixty',
  'seventy',
  'eighty',
  'ninety',
]
const scales = [
  [10000000, 'crore'],
  [100000, 'lakh'],
  [1000, 'thousand'],
  [100, 'hundred'],
] as const

function words(n: number): string {
  if (n < 20) return units[n]
  for (const [scale, name] of scales) {
    if (n >= scale)
      return (
        words(Math.floor(n / scale)) +
        ' ' +
        name +
        (n % scale ? ' ' + words(n % scale) : '')
      )
  }
  return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + units[n % 10] : '')
}

export function amountInWords(value: string) {
  if (!/^\d{1,15}(\.\d{1,2})?$/.test(value)) return ''
  const [whole, fraction = ''] = value.split('.')
  const rupees = Number(whole)
  const paise = Number(fraction.padEnd(2, '0'))
  const text =
    words(rupees) +
    (rupees === 1 ? ' rupee' : ' rupees') +
    (paise ? ' and ' + words(paise) + (paise === 1 ? ' paisa' : ' paise') : '') +
    ' only'
  return text[0].toUpperCase() + text.slice(1)
}
