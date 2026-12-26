import { storagePrefix } from '@/app/storage'
import { formKeys } from '../constants/options'
import type { ZodType } from 'zod'

export function formKey(branch: string, page: string) {
  const scope = Object.hasOwn(formKeys, page)
    ? formKeys[page as keyof typeof formKeys]
    : page
  return storagePrefix + 'form.' + branch + '.' + scope
}
export function readSession<T>(key: string, schema: ZodType<T>) {
  try {
    return schema.safeParse(JSON.parse(sessionStorage.getItem(key) ?? 'null')).data
  } catch {
    return undefined
  }
}
export function writeSession(key: string, value?: unknown) {
  try {
    if (value === undefined) sessionStorage.removeItem(key)
    else sessionStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
export function discardDraft(branch: string, page: string) {
  if (Object.hasOwn(formKeys, page)) writeSession(formKey(branch, page) + '.draft')
}
