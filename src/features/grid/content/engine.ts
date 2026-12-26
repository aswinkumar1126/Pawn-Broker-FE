import Decimal from 'decimal.js'
import type { Design, Field, Formula, Group, Rule } from '../types'
import { emptyGroup } from '../constants/options'

export const defaultDesign: Design = { filter: emptyGroup, highlights: [], formulas: [] }
export type Read = (id: string) => unknown

// Paths come from the application's permitted column definitions.
export function readPath(row: unknown, id: string): unknown {
  let value = row
  for (const part of id.split('.')) {
    if (!value || typeof value !== 'object' || !Object.hasOwn(value, part))
      return undefined
    value = (value as Record<string, unknown>)[part]
  }
  return value
}
export function calculate(formula: Formula, read: Read) {
  const a = read(formula.left)
  const b = formula.right ? read(formula.right) : formula.constant
  if (a == null || b == null || a === '' || b === '') return null
  try {
    const x = new Decimal(String(a)),
      y = new Decimal(String(b))
    const value = {
      '+': () => x.plus(y),
      '−': () => x.minus(y),
      '×': () => x.times(y),
      '÷': () => x.div(y),
      '% of': () => x.times(y).div(100),
    }[formula.operation]()
    const result = value.toDecimalPlaces(formula.digits).toNumber()
    return Number.isFinite(result) ? result : null
  } catch {
    return null
  }
}
export function matchesRule(rule: Rule, read: Read) {
  const raw = read(rule.field)
  const text = String(raw ?? '').toLowerCase()
  const value = rule.value.trim().toLowerCase()
  if (rule.op === 'empty') return !text
  if (rule.op === 'not empty') return !!text
  if (!value || !text) return false
  const same = typeof raw === 'number' ? raw === Number(value) : text === value
  switch (rule.op) {
    case 'equals':
      return same
    case 'not equal':
      return !same
    case 'contains':
      return text.includes(value)
    case 'starts with':
      return text.startsWith(value)
    case 'greater than':
      return Number(text) > Number(value)
    case 'at least':
      return Number(text) >= Number(value)
    case 'less than':
      return Number(text) < Number(value)
    case 'at most':
      return Number(text) <= Number(value)
  }
}
export function matches(group: Group, read: Read): boolean {
  const test = (item: Group | Rule) =>
    'items' in item ? matches(item, read) : matchesRule(item, read)
  return (
    !group.items.length ||
    (group.join === 'AND' ? group.items.every(test) : group.items.some(test))
  )
}
export function describe(group: Group, fields: Field[]): string {
  return group.items
    .map((item) =>
      'items' in item
        ? '(' + describe(item, fields) + ')'
        : [fields.find((f) => f.id === item.field)?.label, item.op, item.value]
            .join(' ')
            .trim(),
    )
    .join(' ' + group.join + ' ')
}
export function validRule(rule: Rule, fields: Field[]) {
  return (
    fields.some((f) => f.id === rule.field) &&
    (rule.op.endsWith('empty') ||
      (!!rule.value.trim() &&
        (!['greater than', 'less than', 'at least', 'at most'].includes(rule.op) ||
          Number.isFinite(Number(rule.value)))))
  )
}
export function validGroup(group: Group, fields: Field[]): boolean {
  return group.items.every((item) =>
    'items' in item
      ? item.items.length > 0 && validGroup(item, fields)
      : validRule(item, fields),
  )
}
export function totals(values: number[]) {
  const sum = values.reduce((a, b) => a.plus(b), new Decimal(0))
  return {
    sum: sum.toNumber(),
    average: values.length ? sum.div(values.length).toDecimalPlaces(4).toNumber() : 0,
  }
}
export function clipboardText(rows: unknown[][]) {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const text = String(cell ?? '').replace(/[\r\n\t]+/g, ' ')
          return /^[\s]*[=+@-]/.test(text) && !Number.isFinite(Number(text))
            ? "'" + text
            : text
        })
        .join('\t'),
    )
    .join('\n')
}

export function newRule(fields: Field[]): Rule {
  const field = fields[0]
  return { field: field.id, op: field.numeric ? 'greater than' : 'contains', value: '' }
}
