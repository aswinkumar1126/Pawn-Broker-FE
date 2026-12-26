import type { Dialog, PaymentKind } from '../constants/options'
import { paymentKinds } from '../constants/options'

export function isPayment(dialog?: Dialog): dialog is PaymentKind {
  return paymentKinds.some((kind) => kind === dialog)
}
