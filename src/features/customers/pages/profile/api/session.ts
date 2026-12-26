import type { Branch } from '@/app/demo'
import { storagePrefix } from '@/app/storage'
import { readSession, writeSession } from '@/features/smart-form/api/session'
import { z } from 'zod'
import { recordSchema, type CustomerRecord } from '../types'

const records = z.record(z.string(), recordSchema)
const key = (branch: Branch) => storagePrefix + 'customers.v1.' + branch.costId
const starKey = (branch: Branch) =>
  storagePrefix + 'customers.favourites.' + branch.costId

// Edited customer details stay in this tab's session. Only favourite IDs stay on the device.
export function readRecords(branch: Branch) {
  return readSession(key(branch), records) ?? {}
}
export function writeRecords(branch: Branch, next: Record<string, CustomerRecord>) {
  return writeSession(key(branch), next)
}
export function readStars(branch: Branch) {
  try {
    return z
      .array(z.string())
      .catch([])
      .parse(JSON.parse(localStorage.getItem(starKey(branch)) ?? '[]'))
  } catch {
    return []
  }
}
export function writeStars(branch: Branch, ids: string[]) {
  try {
    localStorage.setItem(starKey(branch), JSON.stringify(ids))
    return true
  } catch {
    return false
  }
}
