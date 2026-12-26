import type { Branch } from '@/app/demo'
import { storagePrefix } from '@/app/storage'
import { daySchema, type Day } from '../types'

const key = (branch: Branch) => storagePrefix + 'checklist.v1.' + branch.costId
const empty = { done: [], opening: '', received: '', paid: '', closing: '', remark: '' }

/** One day is kept for each branch. A new date starts an empty list. */
export function readDay(branch: Branch, date: string): Day {
  try {
    const saved = daySchema.safeParse(
      JSON.parse(localStorage.getItem(key(branch)) ?? 'null'),
    )
    if (saved.data?.date === date) return saved.data
  } catch {
    /* Start an empty day if storage is unavailable. */
  }
  return { ...empty, date }
}
export function writeDay(branch: Branch, day: Day) {
  try {
    localStorage.setItem(key(branch), JSON.stringify(day))
    return true
  } catch {
    return false
  }
}
