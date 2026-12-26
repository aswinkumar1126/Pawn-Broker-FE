import { z } from 'zod'
import { draftSchema } from '../content/schema'
const customer = z.object({
  id: z.string(),
  label: z.string(),
  phone: z.string(),
  kyc: z.literal('Pending'),
  mobileStatus: z.literal('Unverified'),
})
export const saved = z.object({
  id: z.string(),
  entry: draftSchema,
  decision: z.enum(['Saved', 'Approved', 'Returned']),
  added: z.array(customer),
})
export const session = z.object({
  items: z.array(saved),
  active: z.string().optional(),
  blank: z.boolean(),
})
export const draft = z.object({
  entry: draftSchema,
  added: z.array(customer),
  active: z.string().optional(),
})
