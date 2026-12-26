import { create } from 'zustand'
import { useWorkspace } from '@/app/workspace'
import type { PaymentKind } from '@/features/customers/pages/profile/constants/options'

export type PaymentRequest = {
  kind: PaymentKind
  loan?: string
  amount?: string
  mode?: string
}
/** A payment started from anywhere in the workspace. */
export const usePayment = create<{ request?: PaymentRequest }>(() => ({}))
useWorkspace.subscribe((next, prev) => {
  if (next.branch !== prev.branch) usePayment.setState({ request: undefined })
})
