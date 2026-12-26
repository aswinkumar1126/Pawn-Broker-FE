import { z } from 'zod'

export const formats = {
  date: ['DD-MM-YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD', 'DD MMM YYYY'],
  clock: ['12-hour', '24-hour'],
  zone: ['IST', 'Device', 'UTC'],
  grouping: ['Indian', 'International', 'None'],
  currency: ['₹', 'INR', 'Rs.'],
  decimals: ['Auto', '2', '0'],
  precision: ['3', '2', '4'],
} as const

export const displaySchema = z.object({
  date: z.enum(formats.date).catch('DD-MM-YYYY'),
  clock: z.enum(formats.clock).catch('12-hour'),
  zone: z.enum(formats.zone).catch('IST'),
  grouping: z.enum(formats.grouping).catch('Indian'),
  currency: z.enum(formats.currency).catch('₹'),
  decimals: z.enum(formats.decimals).catch('Auto'),
  precision: z.enum(formats.precision).catch('3'),
  privacy: z.boolean().catch(false),
  names: z.boolean().catch(true),
  phones: z.boolean().catch(true),
  amounts: z.boolean().catch(true),
  weights: z.boolean().catch(false),
})
export type DisplaySettings = z.infer<typeof displaySchema>
export const displayDefaults = displaySchema.parse({})
