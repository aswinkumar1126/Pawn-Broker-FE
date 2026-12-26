import { useState } from 'react'
import { GitBranch, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/input'
import { Modal } from '@/components/ui/overlay'
import {
  conditionFields,
  receiptTypes,
  type Condition,
  type Visibility,
  type Group,
  type Layer,
} from '../types'
import {
  validCondition,
  allowedOperators,
  sampleValue,
  needsValue,
  numericField,
  passes,
  matches as conditionMatches,
  customInputs,
} from '../content/conditions'
import { caption } from '../content/templates'
import type { Editor } from '../hooks/use-editor'

function initialCondition(field: Condition['field'] = 'Status'): Condition {
  return {
    field,
    operator: 'Equals',
    value:
      field === 'Receipt type'
        ? 'Both'
        : numericField(field)
          ? '0'
          : field === 'Status'
            ? 'Active'
            : '',
  }
}
const initial: Visibility = {
  match: 'All',
  collapse: true,
  conditions: [initialCondition()],
}

type Props = { editor: Editor; target: Layer | Group }
export function VisibilityRules({ editor, target }: Props) {
  const [open, setOpen] = useState(false)
  const isLayer = 'type' in target
  const group = isLayer ? editor.groups.find((g) => g.id === target.groupId) : undefined
  const label = isLayer ? caption(target) : target.name
  const rule = target.rule
  return (
    <div className="mb-3 grid gap-2">
      {group && (
        <button
          className="truncate text-left text-xs font-semibold text-brand-ink hover:underline"
          onClick={() => editor.selectGroup(group.id)}
        >
          Select group · {group.name}
        </button>
      )}
      <Button
        size="sm"
        variant="outline"
        disabled={isLayer && target.locked}
        onClick={() => setOpen(true)}
      >
        <GitBranch size={14} />
        Visibility rules{rule && ' (' + rule.conditions.length + ')'}
      </Button>
      {rule && (
        <p className="text-xs leading-relaxed text-muted-foreground">
          {passes(rule, editor.fields) ? 'Visible by rule' : 'Hidden by rule'} ·{' '}
          {rule.collapse ? 'Collapse space' : 'Keep space'}
        </p>
      )}
      {isLayer && group && !passes(group.rule, editor.fields) && (
        <p className="text-xs text-muted-foreground">Hidden by {group.name}</p>
      )}
      {open && (
        <RuleForm
          key={target.id}
          editor={editor}
          name={label}
          group={!isLayer}
          rule={rule}
          close={() => setOpen(false)}
          apply={(name, rule) => {
            if (isLayer) editor.patch({ rule })
            else editor.updateGroup({ ...target, name, rule })
            setOpen(false)
          }}
        />
      )}
    </div>
  )
}

type FormProps = {
  editor: Editor
  name: string
  column?: boolean
  group: boolean
  rule?: Visibility
  close: () => void
  apply: (name: string, rule?: Visibility) => void
}
export function RuleForm({ editor, name, group, column, rule, close, apply }: FormProps) {
  const [label, setLabel] = useState(name)
  const [enabled, setEnabled] = useState(!!rule)
  const [draft, setDraft] = useState<Visibility>(rule ?? initial)
  function update(index: number, next: Condition) {
    setDraft({
      ...draft,
      conditions: draft.conditions.map((c, i) => (index === i ? next : c)),
    })
  }
  const valid = draft.conditions.every(validCondition)
  const knownKeys = new Set([
    ...customInputs(editor.page).keys(),
    ...Object.keys(editor.fields.inputs),
  ])
  const matches = passes(draft, editor.fields)
  return (
    <Modal
      open
      title="Visibility rules"
      description={
        column ? 'Column - ' + name : group ? 'Group · ' + name : 'Element · ' + name
      }
      onOpenChange={(value) => {
        if (!value) close()
      }}
    >
      <form
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          if ((!enabled || valid) && (!group || label.trim()))
            apply(label.trim(), enabled ? draft : undefined)
        }}
      >
        {group && (
          <label>
            Group name
            <Input
              required
              maxLength={60}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </label>
        )}
        <label>
          Visibility
          <Select
            value={enabled ? 'Conditional' : 'Always'}
            onChange={(e) => setEnabled(e.target.value === 'Conditional')}
          >
            <option>Always</option>
            <option>Conditional</option>
          </Select>
        </label>
        {enabled && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <label>
                Action
                <Select
                  value={draft.hideWhenMatched ? 'hide' : 'show'}
                  onChange={(e) =>
                    setDraft({ ...draft, hideWhenMatched: e.target.value === 'hide' })
                  }
                >
                  <option value="show">Show when</option>
                  <option value="hide">Hide when</option>
                </Select>
              </label>
              <label>
                Match rules
                <Select
                  value={draft.match}
                  onChange={(e) =>
                    setDraft({ ...draft, match: e.target.value as Visibility['match'] })
                  }
                >
                  <option value="All">All conditions</option>
                  <option value="Any">Any condition</option>
                </Select>
              </label>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Use record fields or choose Custom input to ask for a value at print time.
            </p>
            {draft.conditions.map((c, i) => {
              const numeric = numericField(c.field)
              const allowed = allowedOperators(c.field)
              return (
                <fieldset
                  key={i}
                  className="grid min-w-0 gap-2 rounded-xl border border-border bg-muted/40 p-3"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    Condition {i + 1}
                    {draft.conditions.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={'Remove condition ' + (i + 1)}
                        onClick={() =>
                          setDraft({
                            ...draft,
                            conditions: draft.conditions.filter((_, n) => i !== n),
                          })
                        }
                      >
                        <Trash2 size={15} />
                      </Button>
                    )}
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Select
                      aria-label={'Field ' + (i + 1)}
                      value={c.field}
                      onChange={(e) =>
                        update(i, initialCondition(e.target.value as Condition['field']))
                      }
                    >
                      <option value="Custom input">Custom input</option>
                      {conditionFields
                        .filter(
                          (field) =>
                            field !== 'Custom input' &&
                            (field !== 'Receipt type' || editor.kind === 'Loan receipt'),
                        )
                        .map((field) => (
                          <option key={field}>{field}</option>
                        ))}
                    </Select>
                    <Select
                      aria-label={'Operator ' + (i + 1)}
                      value={c.operator}
                      onChange={(e) =>
                        update(i, {
                          ...c,
                          operator: e.target.value as Condition['operator'],
                        })
                      }
                    >
                      {allowed.map((op) => (
                        <option key={op}>{op}</option>
                      ))}
                    </Select>
                  </div>
                  {c.field === 'Custom input' && (
                    <label>
                      Input name
                      <Input
                        list={'input-names-' + i}
                        required
                        maxLength={60}
                        placeholder="e.g. Copy type"
                        value={c.key ?? ''}
                        onChange={(e) => update(i, { ...c, key: e.target.value })}
                      />
                      <datalist id={'input-names-' + i}>
                        {Array.from(knownKeys, (key) => (
                          <option
                            key={key}
                            value={key}
                          />
                        ))}
                      </datalist>
                      <small className="text-muted-foreground">
                        Reuse the same name to share one input across rules.
                      </small>
                    </label>
                  )}
                  {needsValue(c.operator) &&
                    (c.field === 'Receipt type' ? (
                      <Select
                        aria-label={'Value ' + (i + 1)}
                        value={c.value}
                        onChange={(e) => update(i, { ...c, value: e.target.value })}
                      >
                        {receiptTypes.map((type) => (
                          <option key={type}>{type}</option>
                        ))}
                      </Select>
                    ) : (
                      <Input
                        aria-label={'Value ' + (i + 1)}
                        required
                        placeholder={numeric ? 'Number without units' : 'Enter value'}
                        maxLength={160}
                        inputMode={numeric ? 'decimal' : 'text'}
                        value={c.value}
                        onChange={(e) => update(i, { ...c, value: e.target.value })}
                      />
                    ))}
                  <small className="text-muted-foreground">
                    Sample · {sampleValue(c, editor.fields) || 'Empty'}
                    {validCondition(c) &&
                      (conditionMatches(c, editor.fields) ? ' - matches' : ' - no match')}
                  </small>
                </fieldset>
              )
            })}
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={draft.conditions.length >= 12}
              onClick={() =>
                setDraft({
                  ...draft,
                  conditions: [...draft.conditions, initialCondition('Status')],
                })
              }
            >
              <Plus size={15} />
              Add condition
            </Button>
            {!column && (
              <label>
                When hidden
                <Select
                  value={draft.collapse ? 'Collapse space' : 'Keep space'}
                  onChange={(e) =>
                    setDraft({ ...draft, collapse: e.target.value === 'Collapse space' })
                  }
                >
                  <option>Collapse space</option>
                  <option>Keep space</option>
                </Select>
              </label>
            )}
            <p
              className="rounded-lg bg-accent p-3 text-xs text-accent-foreground"
              role="status"
            >
              {!valid
                ? 'Enter a valid value for every condition.'
                : matches
                  ? 'Visible for this sample under these rules.'
                  : 'These rules hide this selection for the sample.'}{' '}
              {column
                ? 'Visible columns share the table width.'
                : draft.collapse && 'Following elements must use relative Y to move up.'}
            </p>
          </>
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
            disabled={(group && !label.trim()) || (enabled && !valid)}
          >
            Apply rules
          </Button>
        </div>
      </form>
    </Modal>
  )
}
