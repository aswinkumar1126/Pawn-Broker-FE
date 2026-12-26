import { useState } from 'react'
import { Modal } from '@/components/ui/overlay'
import { Button } from '@/components/ui/button'
import { TextField, PhoneInput } from '@/components/form/fields'
import type { Customer } from '@/components/business/customer'

export function AddCustomer({
  customers,
  close,
  save,
}: {
  customers: Customer[]
  close: () => void
  save: (customer: Customer) => void
}) {
  const [duplicate, warn] = useState(false)
  return (
    <Modal
      open
      title="Add sample customer"
      description="Use fictional details. This customer is available only in this form."
      onOpenChange={(open) => {
        if (!open) close()
      }}
    >
      <form
        className="compact-entry grid gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          event.stopPropagation()
          const data = new FormData(event.currentTarget)
          const phone = String(data.get('mobile'))
          if (
            customers.some(
              (c) =>
                c.phone === phone ||
                (c.label.toLowerCase() ===
                  String(data.get('customerName')).trim().toLowerCase() &&
                  c.phone.endsWith(phone.slice(-4))),
            )
          ) {
            warn(true)
            return
          }
          save({
            id: 'DEMO-' + crypto.randomUUID().slice(0, 6),
            label: String(data.get('customerName')).trim(),
            phone: String(data.get('mobile')),
            kyc: 'Pending',
            mobileStatus: 'Unverified',
          })
          close()
        }}
      >
        <div className="form-rows grid gap-2">
          <TextField
            name="customerName"
            label="Customer name"
            required
            pattern=".*\S.*"
            minLength={2}
            maxLength={70}
            autoComplete="off"
          />
          <PhoneInput
            name="mobile"
            label="Mobile number"
            required
            pattern="[0-9]{10}"
            maxLength={10}
            inputMode="numeric"
            hint="Enter 10 digits"
            autoComplete="off"
          />
        </div>
        {duplicate && (
          <p
            role="alert"
            className="text-xs text-destructive"
          >
            This customer already exists. Choose the existing customer.
          </p>
        )}
        <Button type="submit">Add customer</Button>
      </form>
    </Modal>
  )
}
