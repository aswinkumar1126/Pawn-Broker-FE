import { UnsavedChangesGuard } from '@/components/ui/unsaved-changes'
import { useWorkspace } from '@/app/workspace'
import { useState } from 'react'
import { Paperclip, Send, X } from 'lucide-react'
import { useActivity } from '@/app/activity'
import type { Loan } from '@/app/demo'
import { Textarea } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export function RecordNotes({ loan, standalone }: { loan: Loan; standalone?: boolean }) {
  const entry = useWorkspace((state) => (standalone ? undefined : state.entry))
  const log = useActivity((state) => state.log)
  const [text, setText] = useState('')
  const [file, setFile] = useState<File>()
  const [error, setError] = useState('')
  return (
    <div className="mt-4 rounded-xl border border-border p-3">
      {standalone && <UnsavedChangesGuard dirty={!!text.trim() || !!file} />}
      <Textarea
        value={text}
        maxLength={1500}
        aria-label="Loan note"
        placeholder={entry ? 'Add a transaction note' : 'Add a loan note'}
        onChange={(e) => setText(e.target.value)}
      />
      {file && (
        <button
          className="mt-2 flex max-w-full items-center gap-2 text-xs"
          onClick={() => setFile(undefined)}
        >
          <span className="truncate">{file.name}</span>
          <X size={14} />
        </button>
      )}
      {error && (
        <p
          role="alert"
          className="text-xs text-destructive"
        >
          {error}
        </p>
      )}
      <div className="mt-2 flex items-center justify-between">
        <label className="flex cursor-pointer items-center gap-2 rounded p-2 text-xs focus-within:ring-2">
          <Paperclip size={14} />
          Attach file
          <input
            type="file"
            className="sr-only"
            accept="image/jpeg,image/png,application/pdf"
            onChange={(e) => {
              const next = e.target.files?.[0]
              e.target.value = ''
              if (!next) return
              const valid =
                ['image/jpeg', 'image/png', 'application/pdf'].includes(next.type) &&
                next.size <= 5 * 1024 * 1024
              setFile(valid ? next : undefined)
              setError(valid ? '' : 'Choose a JPG, PNG or PDF up to 5 MB.')
            }}
          />
        </label>
        <Button
          size="sm"
          disabled={!text.trim() && !file}
          onClick={() => {
            log(loan, {
              entryId: entry?.id,
              title: text.trim() ? 'Note added' : 'File attached',
              note: text.trim(),
              file,
            })
            setFile(undefined)
            setText('')
            setError('')
          }}
        >
          <Send size={14} />
          Add to activity
        </Button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Demo only. Notes and files clear on refresh.
      </p>
    </div>
  )
}
