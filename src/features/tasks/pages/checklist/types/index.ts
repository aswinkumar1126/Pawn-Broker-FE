import { z } from 'zod'

export const daySchema = z.object({
  date: z.string(),
  done: z.array(z.string()),
  opening: z.string(),
  received: z.string(),
  paid: z.string(),
  closing: z.string(),
  remark: z.string(),
})
export type Day = z.infer<typeof daySchema>
export type CashField = 'opening' | 'received' | 'paid' | 'closing'
