import { storagePrefix } from '@/app/storage'
import { useState } from 'react'
import { toast } from 'sonner'

// Mount with a stable key. Only store explicit preferences, never record attachments.
export function usePreference<T>(
  key: string,
  fallback: T,
  valid: (value: unknown) => boolean,
  session = false,
) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = JSON.parse(
        (session ? sessionStorage : localStorage).getItem(storagePrefix + key) ?? 'null',
      )
      return valid(stored) ? stored : fallback
    } catch {
      return fallback
    }
  })
  function save(next: T) {
    setValue(next)
    try {
      ;(session ? sessionStorage : localStorage).setItem(
        storagePrefix + key,
        JSON.stringify(next),
      )
    } catch {
      toast.error('Could not store this preference on this device.')
    }
  }
  return [value, save] as const
}
