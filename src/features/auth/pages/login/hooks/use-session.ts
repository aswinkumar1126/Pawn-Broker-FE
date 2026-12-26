import { create } from 'zustand'
import type { QueryClient } from '@tanstack/react-query'
import { basicHeader, createCatalog } from '@/features/masters/api/catalog'
import type { Session } from '../types'
import { authorize } from '../api/authorize'
import { toast } from 'sonner'

type State = { session?: Session; notice?: string }
export const useSession = create<State>(() => ({}))
let sequence = 0
export function disconnect(cache: QueryClient, notice?: string) {
  sequence++
  useSession.setState({ session: undefined, notice })
  cache.clear()
  toast.dismiss()
}
export async function connect(
  user: string,
  password: string,
  cache: QueryClient,
  signal: AbortSignal,
) {
  const key = ++sequence
  const client = createCatalog(basicHeader(user, password), (status, area) => {
    const current = useSession.getState().session
    if (current?.key !== key) return
    if (status === 401) disconnect(cache, 'Your session expired. Sign in again.')
    else
      useSession.setState({
        session: { ...current, readOnly: { ...current.readOnly, [area]: true } },
      })
  })
  await authorize(client, window.location.pathname, signal)
  if (key === sequence && !signal.aborted)
    useSession.setState({
      session: { key, user: user.trim().toLowerCase(), client, readOnly: {} },
      notice: undefined,
    })
}
export function useAccount() {
  const name = useSession((s) => s.session?.user ?? '')
  return { name, initials: name.slice(0, 2).toUpperCase(), role: 'Signed in' }
}
