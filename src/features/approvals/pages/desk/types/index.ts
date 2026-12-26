import { z } from 'zod'

export const staff = z.enum(['maker', 'checker', 'senior', 'head'])
export type Person = z.infer<typeof staff>
export const policy = z
  .object({
    levels: z.number().int().min(1).max(3),
    second: z.number().positive().finite(),
    third: z.number().positive().finite(),
    hours: z.number().int().min(1).max(168),
  })
  .refine((p) => p.levels < 3 || p.third > p.second)
export type Policy = z.infer<typeof policy>
export const decision = z.enum(['Approve', 'Reject', 'Send back'])
export type Decision = z.infer<typeof decision>
const snapshot = z.object({
  amount: z.string(),
  name: z.string(),
  details: z.record(z.string(), z.string()),
})
export type Snapshot = z.infer<typeof snapshot>
const event = z.object({
  by: staff,
  at: z.number(),
  action: z.string(),
  note: z.string(),
  level: z.number(),
  version: z.number(),
})
const request = z.object({
  id: z.string(),
  reference: z.string(),
  kind: z.enum([
    'New loan',
    'Loan review',
    'Repayment',
    'Redemption',
    'Interest payment',
    'Renewal',
  ]),
  maker: staff,
  route: z.array(staff).min(1),
  step: z.number().int().nonnegative(),
  status: z.enum(['Pending', 'Approved', 'Rejected', 'Returned']),
  versions: z.array(snapshot).min(1),
  history: z.array(event).min(1),
  hours: z.number(),
  due: z.number(),
})
export type Request = z.infer<typeof request>
export const book = z.object({ rules: policy, requests: z.array(request) })
export type Book = z.infer<typeof book>
