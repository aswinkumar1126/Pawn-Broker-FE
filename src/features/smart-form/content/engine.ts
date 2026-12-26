import type { KeyboardEvent } from 'react'
import type { FieldRule, Mode } from '../types'

export function editable<T>(rule: FieldRule<T>, mode: Mode, role: string) {
  return (
    (mode === 'Create' || mode === 'Edit') && (!rule.roles || rule.roles.includes(role))
  )
}
export function navigateFields(event: KeyboardEvent<HTMLFormElement>) {
  if (event.defaultPrevented || event.nativeEvent.isComposing) return
  const form = event.currentTarget
  if (!form.contains(event.target as Node)) return
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
    event.preventDefault()
    form.querySelector<HTMLButtonElement>('[data-save]')?.click()
    return
  }
  if (
    event.key !== 'Enter' ||
    !(event.target instanceof HTMLElement) ||
    !event.target.matches('input,select') ||
    event.target.closest('[aria-expanded=true]')
  )
    return
  event.preventDefault()
  const controls = Array.from(
    form.querySelectorAll<HTMLElement>('input:not([type=date]),select,textarea'),
  ).filter(
    (el) => el.getClientRects().length && el.matches(':enabled') && el.tabIndex >= 0,
  )
  const i = controls.indexOf(event.target)
  if (i >= 0)
    (
      controls[i + (event.shiftKey ? -1 : 1)] ??
      form.querySelector<HTMLElement>('[type=submit]')
    )?.focus()
}
