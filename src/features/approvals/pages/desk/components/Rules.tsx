import { useState } from 'react'
import { toast } from 'sonner'
import { Drawer } from '@/components/ui/overlay'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/input'
import { useApprovals } from '../hooks/use-approvals'
import { policy } from '../types'
import { people, reviewers } from '../constants/options'

export function Rules({ close }: { close: () => void }) {
  const { book, configure, person } = useApprovals()
  const [rules, set] = useState(book.rules)
  const canEdit = person === 'head'
  const valid = policy.safeParse(rules).success
  return (
    <Drawer
      open
      title="Approval rules"
      description="These demo rules apply to new and resubmitted requests. Pending reviews keep their existing route."
      onOpenChange={(v) => {
        if (!v) close()
      }}
    >
      {!canEdit && (
        <p className="mb-4 rounded-xl bg-accent p-3 text-sm text-accent-foreground">
          Choose Regional head in the demo profile menu to edit these rules.
        </p>
      )}
      <fieldset
        disabled={!canEdit}
        className="grid gap-4 text-sm"
      >
        <label>
          Number of levels
          <Select
            value={rules.levels}
            onChange={(e) => {
              const levels = Number(e.target.value)
              set({
                ...rules,
                levels,
                second: levels < 2 ? book.rules.second : rules.second,
                third: levels < 3 ? book.rules.third : rules.third,
              })
            }}
          >
            {[1, 2, 3].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </Select>
        </label>
        {reviewers.slice(0, rules.levels).map((id, i) => {
          const key = i === 1 ? 'second' : 'third'
          return (
            <div
              className="rounded-xl border border-border p-4"
              key={id}
            >
              <strong>
                Level {i + 1} · {people[id].role}
              </strong>
              <p className="mb-2 text-xs text-muted-foreground">{people[id].name}</p>
              {i === 0 ? (
                'Every request starts here.'
              ) : (
                <label>
                  Level {i + 1} starts at (₹)
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={rules[key] || ''}
                    onChange={(e) => set({ ...rules, [key]: Number(e.target.value) })}
                  />
                </label>
              )}
            </div>
          )
        })}
        <label>
          Reminder after (hours per level)
          <Input
            min={1}
            max={168}
            type="number"
            value={rules.hours || ''}
            onChange={(e) => set({ ...rules, hours: Number(e.target.value) })}
          />
        </label>
        {!valid && (
          <p
            role="alert"
            className="text-destructive"
          >
            Use increasing positive amounts and 1–168 whole hours.
          </p>
        )}
        {canEdit && (
          <Button
            disabled={!valid}
            onClick={() => {
              if (configure(rules)) {
                toast.success('Approval rules updated.')
                close()
              }
            }}
          >
            Save rules
          </Button>
        )}
      </fieldset>
    </Drawer>
  )
}
