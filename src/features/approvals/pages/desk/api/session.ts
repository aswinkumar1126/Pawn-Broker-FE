import { storagePrefix } from '@/app/storage'
import type { Branch } from '@/app/demo'
import { book, type Book } from '../types'
import { samples } from '../content/workflow'

const key = (branch: Branch) => storagePrefix + 'approvals.v1.' + branch.costId
export function readBook(branch: Branch) {
  try {
    const result = book.safeParse(
      JSON.parse(sessionStorage.getItem(key(branch)) ?? 'null'),
    )
    if (result.success) return result.data
  } catch {
    /* Use demo records if storage is unavailable. */
  }
  return samples(branch, Date.now())
}
export function writeBook(branch: Branch, next: Book) {
  try {
    sessionStorage.setItem(key(branch), JSON.stringify(next))
  } catch {
    throw Error('Unable to save this decision in the browser session.')
  }
}
