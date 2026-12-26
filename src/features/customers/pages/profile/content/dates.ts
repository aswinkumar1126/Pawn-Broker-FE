const day = 86400000
const calendar = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' })

/** The calendar date in India as YYYY-MM-DD. */
export function dateOf(value: string | number) {
  return calendar.format(new Date(value))
}
/** Noon in India, so the same day shows in every configured time zone. */
export function noon(date: string) {
  return date + 'T12:00:00+05:30'
}
export function daysUntil(date: string, now: number) {
  return Math.round((Date.parse(dateOf(date)) - Date.parse(dateOf(now))) / day)
}
export function addMonths(value: string, months: number) {
  const next = new Date(value)
  const date = next.getUTCDate()
  next.setUTCDate(1)
  next.setUTCMonth(next.getUTCMonth() + months)
  const last = new Date(next)
  last.setUTCMonth(last.getUTCMonth() + 1, 0)
  next.setUTCDate(Math.min(date, last.getUTCDate()))
  return next.toISOString()
}
/** Full months from the start up to now. */
export function monthsBetween(start: string, now: number) {
  const a = new Date(start),
    b = new Date(now)
  const months =
    (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth()
  return Math.max(0, Date.parse(addMonths(start, months)) > now ? months - 1 : months)
}
