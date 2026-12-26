import { useQuery } from '@tanstack/react-query'
import type { Session } from '@/features/auth/pages/login/types'
import { loadCompanies } from '../api/directory'
export function useCompanies(session: Session, enabled = true) {
  return useQuery({
    queryKey: ['catalog', session.key, 'companies', 'directory'],
    queryFn: ({ signal }) => loadCompanies(session.client, signal),
    staleTime: 60000,
    retry: false,
    enabled,
  })
}
