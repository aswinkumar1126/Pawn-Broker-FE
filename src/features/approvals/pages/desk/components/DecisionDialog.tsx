import { useState } from 'react'
import { toast } from 'sonner'
import { Modal } from '@/components/ui/overlay'
import { Button } from '@/components/ui/button'
import { TextareaField } from '@/components/form/fields'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { people } from '../constants/options'
import { latest } from '../content/workflow'
import { useApprovals } from '../hooks/use-approvals'
import type { Decision, Request } from '../types'

export function DecisionDialog({
  targets,
  action,
  close,
  done,
}: {
  targets: Request[]
  action: Decision
  close: () => void
  done: () => void
}) {
  const [note, write] = useState('')
  const { person, review } = useApprovals()
  const format = useDisplay()
  const required = action !== 'Approve'
  return (
    <Modal
      open
      title={
        action +
        ' ' +
        targets.length +
        (targets.length === 1 ? ' request?' : ' requests?')
      }
      description={'Acting as ' + people[person].name + ' · ' + people[person].role}
      onOpenChange={(v) => {
        if (!v) close()
      }}
    >
      <div className="mb-4 max-h-56 divide-y divide-border overflow-auto rounded-xl bg-muted px-3 text-sm">
        {targets.map((r) => {
          const next = r.route[r.step + 1]
          return (
            <div
              key={r.id}
              className="py-3"
            >
              <strong>
                {r.reference} · {format.money(latest(r).amount)}
              </strong>
              <p className="text-xs">
                {action === 'Reject'
                  ? 'Closes this request.'
                  : action === 'Send back'
                    ? 'Returns to the maker for correction.'
                    : next
                      ? 'Next review by ' + people[next].name
                      : 'Completes the final review.'}
              </p>
            </div>
          )
        })}
      </div>
      <TextareaField
        label={required ? 'Reason' : 'Review note'}
        required={required}
        value={note}
        onChange={(e) => write(e.target.value)}
        rows={3}
        maxLength={500}
        placeholder={
          required ? 'Explain what needs attention…' : 'Optional note for the timeline'
        }
      />
      <div className="mt-5 flex justify-end gap-2">
        <Button
          variant="outline"
          onClick={close}
        >
          Cancel
        </Button>
        <Button
          variant={action === 'Reject' ? 'danger' : 'primary'}
          disabled={required && !note.trim()}
          onClick={() => {
            if (review(targets, action, note)) {
              toast.success('Decision recorded in the demo timeline.')
              done()
            }
          }}
        >
          Confirm {action.toLowerCase()}
        </Button>
      </div>
    </Modal>
  )
}
