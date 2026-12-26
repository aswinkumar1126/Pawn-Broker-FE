import { lockKey, delays } from '../constants/options'
import type { LockState } from '../types'
export function readLock(): LockState | null {
  try {
    const data = JSON.parse(sessionStorage.getItem(lockKey) ?? 'null')
    if (
      !data ||
      !delays.includes(data.minutes) ||
      typeof data.last !== 'number' ||
      typeof data.salt !== 'string' ||
      typeof data.verifier !== 'string'
    )
      return null
    return {
      ...data,
      locked: data.locked || Date.now() - data.last >= data.minutes * 60000,
    }
  } catch {
    return null
  }
}
export function storeLock(value: LockState | null) {
  try {
    if (value) sessionStorage.setItem(lockKey, JSON.stringify(value))
    else sessionStorage.removeItem(lockKey)
    return true
  } catch {
    return false
  }
}
export async function derive(pin: string, salt: string) {
  const encode = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encode.encode(pin), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: encode.encode(salt), iterations: 600000, hash: 'SHA-256' },
    key,
    256,
  )
  return btoa(String.fromCharCode(...new Uint8Array(bits)))
}
