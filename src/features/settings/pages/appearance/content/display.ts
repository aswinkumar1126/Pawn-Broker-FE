import Decimal from 'decimal.js'
import type { DisplaySettings } from '../constants/display'

export function makeDisplay(settings: DisplaySettings) {
  const { privacy, grouping, currency, decimals, precision, zone, clock, date } = settings
  const hidden = '••••••'
  const numbers = new Intl.NumberFormat(grouping === 'Indian' ? 'en-IN' : 'en-US', {
    useGrouping: grouping !== 'None',
  })
  const timeZone = zone === 'Device' ? undefined : zone === 'IST' ? 'Asia/Kolkata' : 'UTC'
  const calendar = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    day: '2-digit',
    month: date === 'DD MMM YYYY' ? 'short' : '2-digit',
    year: 'numeric',
  })
  const time = new Intl.DateTimeFormat('en-IN', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: clock === '12-hour' ? 'h12' : 'h23',
  })
  function day(value: string) {
    const parts = calendar.formatToParts(new Date(value))
    const part = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
    return date
      .replace('YYYY', part('year'))
      .replace(/MMM?/, part('month'))
      .replace('DD', part('day'))
  }
  const hideAmounts = privacy && settings.amounts
  return {
    hideAmounts,
    zone: zone === 'Device' ? calendar.resolvedOptions().timeZone : zone,
    day,
    timestamp: (value: string) => day(value) + ' · ' + time.format(new Date(value)),
    customer: (name: string) => (privacy && settings.names ? hidden : name),
    phone: (value: string) =>
      privacy && settings.phones ? '•••••• ' + value.slice(-4) : value,
    weight: (value: number | string) =>
      privacy && settings.weights
        ? hidden
        : new Decimal(value).toFixed(Number(precision)),
    money(value: number | string) {
      if (hideAmounts) return hidden
      const amount = new Decimal(value)
      const digits =
        decimals === 'Auto'
          ? typeof value === 'string' || !amount.isInteger()
            ? 2
            : 0
          : Number(decimals)
      const [whole, fraction] = amount.abs().toFixed(digits).split('.')
      return (
        (amount.isNegative() ? '-' : '') +
        (currency === '₹' ? currency : currency + ' ') +
        numbers.format(BigInt(whole)) +
        (fraction ? '.' + fraction : '')
      )
    },
  }
}
