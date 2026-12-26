import { useState } from 'react'
import { toast } from 'sonner'
import type { Loan } from '@/app/demo'
import { PhoneInput, TextField, TextareaField } from '@/components/form/fields'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/overlay'
import { useDisplaySettings } from '@/features/settings/pages/appearance/hooks/use-display'
import { duplicates, identityOf, type Known } from '../content/alerts'
import { detailChanges, detailErrors, detailLabels } from '../content/details'
import { useCustomers } from '../hooks/use-customers'
import type { Details, Profile } from '../types'

export function DetailsDialog({
  loan,
  profile,
  known,
  close,
}: {
  loan: Loan
  profile: Profile
  known: Known[]
  close: () => void
}) {
  const change = useCustomers((s) => s.change)
  const privacy = useDisplaySettings((s) => s.settings.privacy)
  const before = profile.record.details
  const [values, set] = useState(before)
  const [checked, check] = useState(false)
  if (privacy)
    return (
      <Modal
        open
        title="Update customer details"
        onOpenChange={close}
      >
        <p className="text-sm">Turn off privacy mode to edit customer details.</p>
      </Modal>
    )
  const errors = detailErrors(values, before)
  const changes = detailChanges(before, values)
  const same = duplicates(
    { id: profile.customer.id, details: values, identity: identityOf(profile) },
    known,
  ).filter((d) => /phone|name/.test(d.reason))
  const field = (key: keyof Details) => ({
    label: detailLabels[key],
    value: values[key],
    error: checked ? errors[key] : undefined,
    onChange: (e: { target: { value: string } }) =>
      set({ ...values, [key]: e.target.value }),
  })
  return (
    <Modal
      open
      title="Update customer details"
      description="Each change is written to the audit history."
      onOpenChange={close}
    >
      <form
        className="grid gap-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          check(true)
          if (Object.keys(errors).length || !changes.length) return
          const details = Object.fromEntries(
            Object.entries(values).map(([key, value]) => [key, value.trim()]),
          ) as Details
          if (
            change(
              loan,
              () => ({ details }),
              changes.map(({ label, ...values }) => ({
                title: label + ' changed',
                ...values,
              })),
            )
          ) {
            toast.success('Customer details updated.')
            close()
          }
        }}
      >
        <TextField
          {...field('label')}
          required
          maxLength={70}
        />
        <PhoneInput
          {...field('phone')}
          required
          inputMode="numeric"
          maxLength={10}
          autoComplete="off"
          hint="A new number has to be verified again"
        />
        <TextField
          {...field('email')}
          type="email"
          maxLength={120}
        />
        <TextareaField
          {...field('address')}
          rows={2}
          maxLength={250}
        />
        <TextField
          {...field('occupation')}
          maxLength={60}
        />
        {same.map((match) => (
          <p
            key={match.id}
            role="status"
            className="text-xs text-destructive"
          >
            {match.id} has the same {match.reason}. Check that this is not a duplicate.
          </p>
        ))}
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={close}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!changes.length}
          >
            Save changes
          </Button>
        </div>
      </form>
    </Modal>
  )
}
