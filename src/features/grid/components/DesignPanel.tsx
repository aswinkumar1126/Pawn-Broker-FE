import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/overlay'
import { Input, Select } from '@/components/ui/input'
import type { Design, Field, Formula } from '../types'
import { validGroup, validRule, newRule } from '../content/engine'
import { emptyGroup, operations, tones } from '../constants/options'
import { FieldSelect, RuleEditor, RuleGroup } from './Rules'

export type DesignTool =
  'Advanced filters' | 'Conditional formatting' | 'Calculated columns'
export function DesignPanel({
  tool,
  design,
  fields,
  apply,
  close,
}: {
  tool: DesignTool
  design: Design
  fields: Field[]
  apply: (value: Design) => void
  close: () => void
}) {
  const [draft, set] = useState(design)
  const { filter, highlights, formulas } = draft
  const numeric = fields.filter((f) => f.numeric && !f.id.startsWith('calc-'))
  const formula = tool === 'Calculated columns'
  const conditions = tool === 'Advanced filters'
  const valid = conditions
    ? validGroup(filter, fields)
    : formula
      ? formulas.every(
          (f) =>
            f.label.trim() &&
            (!f.right
              ? f.constant.trim() &&
                Number.isFinite(Number(f.constant)) &&
                !(f.operation === '÷' && Number(f.constant) === 0)
              : true) &&
            ![...fields.filter((x) => !x.id.startsWith('calc-')), ...formulas].some(
              (x) =>
                x.id !== f.id &&
                x.label.trim().toLowerCase() === f.label.trim().toLowerCase(),
            ),
        )
      : highlights.every((h) => validRule(h.when, fields))
  return (
    <Modal
      open
      title={tool}
      onOpenChange={close}
      description={
        conditions
          ? 'Combine conditions across columns. Each group has its own AND or OR logic.'
          : formula
            ? 'Calculate a value for each row. Division by zero shows an empty cell.'
            : 'Highlight matching cells or entire rows. The first matching rule wins.'
      }
    >
      <div className="grid-designer">
        {conditions ? (
          <RuleGroup
            group={filter}
            fields={fields}
            change={(filter) => set({ ...draft, filter })}
          />
        ) : formula ? (
          <>
            {formulas.map((f) => {
              const patch = (value: Partial<Formula>) =>
                set({
                  ...draft,
                  formulas: formulas.map((item) =>
                    item === f ? { ...f, ...value } : item,
                  ),
                })
              return (
                <div
                  className="grid-group"
                  key={f.id}
                >
                  <div className="rule-row">
                    <Input
                      aria-label="Column heading"
                      placeholder="Column heading"
                      maxLength={40}
                      value={f.label}
                      onChange={(e) => patch({ label: e.target.value })}
                    />
                    <button
                      className="grid-icon"
                      aria-label="Remove calculation"
                      onClick={() =>
                        set({ ...draft, formulas: formulas.filter((item) => item !== f) })
                      }
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <div className="grid-rule">
                    <FieldSelect
                      fields={numeric}
                      label="First operand"
                      value={f.left}
                      onChange={(left) => patch({ left })}
                    />
                    <Select
                      aria-label="Operation"
                      value={f.operation}
                      onChange={(e) =>
                        patch({ operation: e.target.value as Formula['operation'] })
                      }
                    >
                      {operations.map((op) => (
                        <option key={op}>{op}</option>
                      ))}
                    </Select>
                    <FieldSelect
                      label="Second operand"
                      fields={[{ id: '', label: 'Number', numeric: true }, ...numeric]}
                      value={f.right}
                      onChange={(right) => patch({ right })}
                    />
                  </div>
                  <div className="tools-line">
                    {!f.right && (
                      <label>
                        Number
                        <Input
                          aria-label="Constant"
                          type="number"
                          value={f.constant}
                          onChange={(e) => patch({ constant: e.target.value })}
                        />
                      </label>
                    )}
                    <label>
                      Decimals
                      <Select
                        value={f.digits}
                        onChange={(e) => patch({ digits: Number(e.target.value) })}
                      >
                        {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                          <option key={n}>{n}</option>
                        ))}
                      </Select>
                    </label>
                  </div>
                </div>
              )
            })}
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                set({
                  ...draft,
                  formulas: [
                    ...formulas,
                    {
                      id: 'calc-' + crypto.randomUUID(),
                      label: '',
                      left: numeric[0].id,
                      operation: '×',
                      right: '',
                      constant: '1',
                      digits: 2,
                    },
                  ],
                })
              }
            >
              <Plus size={14} />
              Add calculation
            </Button>
          </>
        ) : (
          <>
            {highlights.map((h, i) => {
              const patch = (value: Partial<typeof h>) =>
                set({
                  ...draft,
                  highlights: highlights.map((item) =>
                    item === h ? { ...h, ...value } : item,
                  ),
                })
              return (
                <div
                  key={i}
                  className="grid-group"
                >
                  <RuleEditor
                    fields={fields}
                    rule={h.when}
                    change={(when) => patch({ when })}
                  />
                  <div className="rule-row">
                    <FieldSelect
                      label="Highlight target"
                      fields={[
                        { id: '*', label: 'Entire row', numeric: false },
                        ...fields,
                      ]}
                      value={h.target}
                      onChange={(target) => patch({ target })}
                    />
                    <Select
                      aria-label="Highlight color"
                      className={'tone-' + h.tone}
                      value={h.tone}
                      onChange={(e) => patch({ tone: e.target.value as typeof h.tone })}
                    >
                      {tones.map((tone) => (
                        <option key={tone}>{tone}</option>
                      ))}
                    </Select>
                    <button
                      className="grid-icon"
                      aria-label="Remove highlight"
                      onClick={() =>
                        set({
                          ...draft,
                          highlights: highlights.filter((item) => item !== h),
                        })
                      }
                    >
                      <X size={15} />
                    </button>
                  </div>
                </div>
              )
            })}
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                set({
                  ...draft,
                  highlights: [
                    ...highlights,
                    { when: newRule(fields), target: '*', tone: 'Attention' },
                  ],
                })
              }
            >
              <Plus size={14} />
              Add rule
            </Button>
          </>
        )}
        {!valid && (
          <p role="alert">
            {formula
              ? 'Use a unique heading, a valid number and a nonzero divisor.'
              : 'Complete each condition or remove empty groups.'}
          </p>
        )}
        <div className="tools-line justify-end">
          {conditions && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => apply({ ...design, filter: emptyGroup })}
            >
              Clear rules
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={close}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            disabled={!valid}
            onClick={() => apply(draft)}
          >
            Apply
          </Button>
        </div>
      </div>
    </Modal>
  )
}
