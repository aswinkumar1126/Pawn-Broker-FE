import { fontNames } from '@/theme/typography'
import type { JewelleryDetail, PrintRow } from '@/app/demo'
import { z } from 'zod'

export const documentKinds = ['Loan receipt', 'Packet label'] as const
export type Kind = (typeof documentKinds)[number]
export const fieldKeys = [
  'Receipt type',
  'Company',
  'Branch',
  'Cost ID',
  'Loan number',
  'Customer',
  'Customer ID',
  'Mobile',
  'Packet',
  'Jewellery',
  'Purity',
  'Weight',
  'Amount',
  'Status',
  'Printed on',
  'Operator',
  'KYC status',
  'Mobile status',
  'Jewellery rows',
  'Total pieces',
] as const
export type Fields = Record<(typeof fieldKeys)[number], string> & {
  inputs: Record<string, string>
  jewelleryRows: JewelleryDetail[]
  tables: Record<string, PrintRow[]>
}
export const elements = [
  'Text',
  'Field',
  'Line',
  'Box',
  'Logo',
  'QR code',
  'Barcode',
  'Dynamic table',
] as const
export const fonts = ['Arial', ...fontNames, 'Courier New'] as const

export const receiptTypes = ['Both', 'Weight', 'Amount'] as const
export type ReceiptType = (typeof receiptTypes)[number]
export const operators = [
  'Equals',
  'Not equal',
  'Greater than',
  'Less than',
  'At least',
  'At most',
  'Contains',
  'Does not contain',
  'Starts with',
  'Ends with',
  'Is present',
  'Is empty',
] as const
export const conditionFields = [...fieldKeys, 'Custom input'] as const
const condition = z.object({
  field: z.enum(conditionFields),
  key: z.string().trim().min(1).max(60).optional(),
  operator: z.enum(operators),
  value: z.string().max(160),
})
const visibility = z.object({
  hideWhenMatched: z.boolean().optional(),
  match: z.enum(['All', 'Any']),
  collapse: z.boolean(),
  conditions: z.array(condition).min(1).max(12),
})
const groupSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(1).max(60),
  rule: visibility.optional(),
})
export type Group = z.infer<typeof groupSchema>
export type Condition = z.infer<typeof condition>
export type Visibility = z.infer<typeof visibility>
const distance = z.number().min(0).max(420)
const column = z.object({
  key: z.string().trim().min(1).max(100),
  heading: z.string().max(100),
  width: z.number().positive().max(1000),
  align: z.enum(['left', 'center', 'right']),
  decimals: z.number().int().min(0).max(6).optional(),
  sum: z.boolean().optional(),
  rule: visibility.optional(),
})
export type TableColumn = z.infer<typeof column>
const element = z.object({
  source: z.string().trim().min(1).max(100).optional(),
  columns: z.array(column).min(1).max(32).optional(),
  id: z.string(),
  type: z.preprocess(
    (value) => (value === 'Jewellery table' ? 'Dynamic table' : value),
    z.enum(elements),
  ),
  text: z.string().max(160),
  field: z.enum(fieldKeys),
  x: distance,
  y: z.number().nonnegative(),
  after: z.string().optional(),
  gap: distance.optional(),
  fromTop: z.boolean().optional(),
  rowHeight: z.number().min(3).max(20).optional(),
  totals: z.boolean().optional(),
  w: distance.positive(),
  h: distance.positive(),
  size: z.number().min(4).max(96),
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  font: z.enum(fonts),
  bold: z.boolean(),
  align: z.enum(['left', 'center', 'right']),
  locked: z.boolean(),
  hidden: z.boolean(),
  rule: visibility.optional(),
  groupId: z.string().optional(),
})
export type Layer = z.infer<typeof element> & {
  excluded?: 'collapse' | 'reserve'
  range?: { start: number; end: number }
}
export const layoutSchema = z.object({
  width: z.number().min(30).max(297),
  height: z.number().min(20).max(420),
  layers: z.array(element).max(150),
  groups: z.array(groupSchema).max(150).optional(),
})
export type Layout = Omit<z.infer<typeof layoutSchema>, 'layers'> & { layers: Layer[] }
export const profileSchema = z.object({
  layout: layoutSchema,
  printer: z.string(),
  copies: z.number().int().min(1).max(100),
  active: z.boolean(),
})
export type Profile = z.infer<typeof profileSchema>

export const templatesSchema = z.array(
  z.object({ name: z.string().trim().min(1).max(60), layout: layoutSchema }),
)
export type Template = z.infer<typeof templatesSchema>[number]
