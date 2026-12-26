import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { derive, readLock, storeLock } from '../api/lock'
import type { LockState } from '../types'

export function useLock() {
  const [state, set] = useState(readLock)
  function change(value: LockState | null) {
    if (!storeLock(value)) throw Error('Session storage is unavailable.')
    set(value)
  }
  async function configure(pin: string, minutes: number) {
    const salt = crypto.randomUUID()
    change({
      salt,
      minutes,
      verifier: await derive(pin, salt),
      locked: false,
      last: Date.now(),
    })
  }
  async function verify(pin: string, disable = false) {
    if (!state || (await derive(pin, state.salt)) !== state.verifier)
      throw Error('Incorrect PIN. Try again.')
    change(disable ? null : { ...state, locked: false, last: Date.now() })
  }
  function lock() {
    if (!state) return
    const next = { ...state, locked: true }
    if (!storeLock(next)) toast.error('Lock could not be remembered after reload.')
    set(next)
  }
  useEffect(() => {
    if (!state || state.locked) return
    let last = state.last,
      stored = last
    function activity() {
      if (!state) return
      const now = Date.now()
      if (now - last >= state.minutes * 60000) {
        check()
        return
      }
      if (document.hidden) return
      last = now
      if (now - stored > 1000) {
        stored = now
        storeLock({ ...state, last })
      }
    }
    function check() {
      if (!state || Date.now() - last < state.minutes * 60000) return
      const next = { ...state, locked: true }
      storeLock(next)
      set(next)
    }
    const timer = setInterval(check, 1000)
    const events = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart']
    events.forEach((event) => window.addEventListener(event, activity, true))
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(timer)
      events.forEach((event) => window.removeEventListener(event, activity, true))
      document.removeEventListener('visibilitychange', check)
    }
  }, [state])
  return { state, configure, verify, lock }
}
