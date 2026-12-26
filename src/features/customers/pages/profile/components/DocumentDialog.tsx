import { useState } from 'react'
import { toast } from 'sonner'
import { operator, type Loan } from '@/app/demo'
import { DocumentUploader } from '@/components/form/document-uploader'
import { SelectField, TextField } from '@/components/form/fields'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/overlay'
import { fileLimit, imageTypes, thumbnail } from '../api/files'
import { documentTypes } from '../constants/options'
import { missingDocuments } from '../content/alerts'
import { dateOf } from '../content/dates'
import { useCustomers } from '../hooks/use-customers'
import type { CustomerDocument, Profile } from '../types'

export function DocumentDialog({
  loan,
  profile,
  close,
}: {
  loan: Loan
  profile: Profile
  close: () => void
}) {
  const { change, keep } = useCustomers()
  const [type, setType] = useState<CustomerDocument['type']>(
    missingDocuments(profile)[0] ?? 'Identity proof',
  )
  const [number, setNumber] = useState('')
  const [expires, setExpires] = useState('')
  const [file, setFile] = useState<File>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [today] = useState(() => dateOf(Date.now()))
  async function save() {
    if (!file) return
    setBusy(true)
    const id = crypto.randomUUID()
    const last = number.replace(/\W/g, '').slice(-4)
    const item: CustomerDocument = {
      id,
      type,
      name: file.name,
      // Only the last four characters of a document number are kept.
      number: last && '•••• ' + last,
      at: new Date().toISOString(),
      expires,
      by: operator.name,
    }
    try {
      const face =
        type === 'Photograph' && imageTypes.includes(file.type)
          ? await thumbnail(file)
          : undefined
      const saved = change(
        loan,
        (r) => ({
          // A new copy takes the place of the earlier one. Receipts and other files add up.
          documents: [
            item,
            ...r.documents.filter(
              (d) => d.type !== type || type === 'Receipt' || type === 'Other',
            ),
          ],
          photos: face ? { ...r.photos, face } : r.photos,
        }),
        { title: type + ' uploaded', after: file.name, covered: true },
      )
      if (saved) {
        keep(id, file)
        toast.success(type + ' added.')
        close()
      }
    } catch {
      setError('Could not read this file.')
    }
    setBusy(false)
  }
  return (
    <Modal
      open
      title="Upload document"
      description="Demo only. The file stays in this window and clears on refresh."
      onOpenChange={close}
    >
      <form
        className="grid gap-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          void save()
        }}
      >
        <SelectField
          label="Document type"
          options={documentTypes}
          value={type}
          onChange={(e) => setType(e.target.value as CustomerDocument['type'])}
        />
        <DocumentUploader
          label="Choose a JPG, PNG or PDF up to 5 MB"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          onSelect={(next) => {
            const valid =
              next &&
              [...imageTypes, 'application/pdf'].includes(next.type) &&
              next.size <= fileLimit
            setFile(valid ? next : undefined)
            setError(next && !valid ? 'Choose a JPG, PNG or PDF up to 5 MB.' : '')
          }}
        />
        {error && (
          <p
            role="alert"
            className="text-xs text-destructive"
          >
            {error}
          </p>
        )}
        {type !== 'Photograph' && (
          <div className="grid grid-cols-2 gap-3">
            <TextField
              label="Document number"
              value={number}
              maxLength={30}
              autoComplete="off"
              hint="Only the last 4 are kept"
              onChange={(e) => setNumber(e.target.value)}
            />
            <TextField
              label="Valid until"
              type="date"
              min={today}
              value={expires}
              onChange={(e) => setExpires(e.target.value)}
            />
          </div>
        )}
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
            loading={busy}
            disabled={!file}
          >
            Add document
          </Button>
        </div>
      </form>
    </Modal>
  )
}
