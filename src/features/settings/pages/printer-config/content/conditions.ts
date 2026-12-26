import Decimal from 'decimal.js'
import { weightUnit } from '@/lib/weight'
import {
  operators,
  type Condition,
  type Fields,
  type Layout,
  type Visibility,
} from '../types'

export const numericField = (field: Condition['field']) =>
  ['Weight', 'Amount', 'Jewellery rows', 'Total pieces'].includes(field)
export const needsValue = (op: Condition['operator']) =>
  op !== 'Is empty' && op !== 'Is present'
const comparisons = ['Greater than', 'Less than', 'At least', 'At most']
const patterns = ['Contains', 'Does not contain', 'Starts with', 'Ends with']
const decimal = /^-?\d+(\.\d+)?$/

export function allowedOperators(field: Condition['field']) {
  return operators.filter((op) => {
    if (comparisons.includes(op)) return numericField(field) || field === 'Custom input'
    if (patterns.includes(op)) return !numericField(field) && field !== 'Receipt type'
    return true
  })
}
export function validCondition(c: Condition) {
  if (c.field === 'Custom input' && !c.key?.trim()) return false
  if (!needsValue(c.operator)) return true
  const value = c.value.trim()
  return numericField(c.field) || comparisons.includes(c.operator)
    ? decimal.test(value)
    : !!value
}

export function sampleValue(c: Condition, fields: Fields) {
  if (c.field !== 'Custom input') return fields[c.field]
  const key = c.key?.trim()
  return key && Object.hasOwn(fields.inputs, key) ? fields.inputs[key] : ''
}

export function matches(c: Condition, fields: Fields) {
  if (!validCondition(c)) return false
  const { field, operator } = c
  const actual = sampleValue(c, fields).trim()
  const expected = c.value.trim()
  if (operator === 'Is empty') return !actual
  if (operator === 'Is present') return !!actual
  if (numericField(field) || comparisons.includes(operator)) {
    const number =
      field === 'Amount'
        ? actual.replace(/[₹,]/g, '').trim()
        : field === 'Weight'
          ? actual.replace(weightUnit, '').trim()
          : actual
    if (!decimal.test(number)) return false
    const comparison = new Decimal(number).cmp(expected)
    switch (operator) {
      case 'Greater than':
        return comparison > 0
      case 'Less than':
        return comparison < 0
      case 'At least':
        return comparison >= 0
      case 'At most':
        return comparison <= 0
      case 'Equals':
        return comparison === 0
      default:
        return operator === 'Not equal' && comparison !== 0
    }
  }
  const a = actual.toLowerCase(),
    b = expected.toLowerCase()
  switch (operator) {
    case 'Contains':
      return a.includes(b)
    case 'Does not contain':
      return !a.includes(b)
    case 'Starts with':
      return a.startsWith(b)
    case 'Ends with':
      return a.endsWith(b)
    case 'Equals':
      return a === b
    default:
      return operator === 'Not equal' && a !== b
  }
}

export function passes(rule: Visibility | undefined, fields: Fields) {
  if (!rule) return true
  const check = (c: Condition) => matches(c, fields)
  const match =
    rule.match === 'All' ? rule.conditions.every(check) : rule.conditions.some(check)
  return rule.hideWhenMatched ? !match : match
}

export function ruleTargets(page: Layout) {
  return [
    ...page.layers,
    ...(page.groups ?? []),
    ...page.layers.flatMap((layer) => layer.columns ?? []),
  ]
}
export function customInputs(page: Layout) {
  const inputs = new Map<string, Set<string>>()
  for (const target of ruleTargets(page)) {
    for (const condition of target.rule?.conditions ?? []) {
      const key = condition.key?.trim()
      if (condition.field !== 'Custom input' || !key) continue
      const options = inputs.get(key) ?? new Set<string>()
      if (['Equals', 'Not equal'].includes(condition.operator))
        options.add(condition.value.trim())
      inputs.set(key, options)
    }
  }
  return inputs
}
