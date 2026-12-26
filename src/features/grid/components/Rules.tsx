import { newRule } from '../content/engine'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/input'
import { operators } from '../constants/options'
import type { Field, Rule, Group } from '../types'

export function FieldSelect({
  fields,
  value,
  label,
  onChange,
}: {
  fields: Field[]
  value: string
  label: string
  onChange: (value: string) => void
}) {
  return (
    <Select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {fields.map((f) => (
        <option
          key={f.id}
          value={f.id}
        >
          {f.label}
        </option>
      ))}
    </Select>
  )
}
export function RuleEditor({
  rule,
  fields,
  change,
}: {
  rule: Rule
  fields: Field[]
  change: (rule: Rule) => void
}) {
  const numeric = fields.find((f) => f.id === rule.field)?.numeric
  return (
    <div className="grid-rule">
      <FieldSelect
        fields={fields}
        label="Rule column"
        value={rule.field}
        onChange={(field) => change(newRule(fields.filter((f) => f.id === field)))}
      />
      <Select
        aria-label="Comparison"
        value={rule.op}
        onChange={(e) => change({ ...rule, op: e.target.value as Rule['op'], value: '' })}
      >
        {operators
          .filter((_, i) => numeric || i < 4 || i > 7)
          .map((op) => (
            <option key={op}>{op}</option>
          ))}
      </Select>
      {!rule.op.endsWith('empty') && (
        <Input
          aria-label="Comparison value"
          placeholder="Value"
          maxLength={120}
          inputMode={numeric ? 'decimal' : 'text'}
          value={rule.value}
          onChange={(e) => change({ ...rule, value: e.target.value })}
        />
      )}
    </div>
  )
}
export function RuleGroup({
  group,
  fields,
  change,
  depth = 0,
}: {
  group: Group
  fields: Field[]
  change: (value: Group) => void
  depth?: number
}) {
  const { items, join } = group
  const set = (items: Group['items']) => change({ ...group, items })
  return (
    <div className="grid-group">
      <div className="tools-line">
        <div className="grid-join">
          {(['AND', 'OR'] as const).map((mode) => (
            <button
              key={mode}
              aria-pressed={join === mode}
              onClick={() => change({ ...group, join: mode })}
            >
              {mode}
            </button>
          ))}
        </div>
        <span className="text-xs text-muted-foreground">
          {join === 'AND' ? 'Match all' : 'Match any'}
        </span>
      </div>
      {items.map((item, i) => {
        const update = (next: Rule | Group) =>
          set(items.map((old, j) => (i === j ? next : old)))
        return (
          <div
            className="rule-row"
            key={i}
          >
            {'items' in item ? (
              <RuleGroup
                group={item}
                fields={fields}
                depth={depth + 1}
                change={update}
              />
            ) : (
              <RuleEditor
                rule={item}
                fields={fields}
                change={update}
              />
            )}
            <button
              className="grid-icon"
              aria-label="Remove condition"
              onClick={() => set(items.filter((_, j) => i !== j))}
            >
              <Trash2 size={14} />
            </button>
          </div>
        )
      })}
      <div className="tools-line">
        <Button
          size="sm"
          variant="outline"
          onClick={() => set([...items, newRule(fields)])}
        >
          <Plus size={14} />
          Condition
        </Button>
        {depth < 3 && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() =>
              set([
                ...items,
                { join: join === 'AND' ? 'OR' : 'AND', items: [newRule(fields)] },
              ])
            }
          >
            Add group
          </Button>
        )}
      </div>
    </div>
  )
}
