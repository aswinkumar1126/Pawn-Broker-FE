import { useEffect, useState } from 'react'
import { writeSession } from '../api/session'

export function useDraft(
  key: string,
  value: unknown,
  dirty: boolean,
  recovered: boolean,
) {
  const serialized = JSON.stringify(value)
  const [status, setStatus] = useState(recovered ? 'Draft recovered' : '')
  useEffect(() => {
    const ok = writeSession(key + '.draft', dirty ? JSON.parse(serialized) : undefined)
    const timer = setTimeout(
      () =>
        setStatus(!ok ? 'Storage unavailable' : dirty ? 'Draft saved in this tab' : ''),
      recovered ? 3000 : 250,
    )
    return () => clearTimeout(timer)
  }, [dirty, key, serialized, recovered])
  return status
}
