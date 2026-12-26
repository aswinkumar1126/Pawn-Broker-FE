import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import type { Session } from '@/features/auth/pages/login/types'
import type { Master } from '../types'

export function useList(master: Master, session: Session) {
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState({
    offset: 0,
    limit: 50,
    status: 'all',
    parentId: '',
    q: '',
  })
  function filter(patch: Partial<typeof filters>) {
    setFilters((old) => ({ ...old, offset: 0, ...patch }))
  }
  useEffect(() => {
    const timer = setTimeout(
      () =>
        setFilters((old) =>
          old.q === search.trim() ? old : { ...old, q: search.trim(), offset: 0 },
        ),
      280,
    )
    return () => clearTimeout(timer)
  }, [search])
  const { offset, limit, parentId, q, status } = filters
  const params = {
    offset,
    limit,
    parentId: parentId || undefined,
    q: q || undefined,
    active: status === 'all' ? undefined : status === 'active',
  }
  const page = useQuery({
    queryKey: ['catalog', session.key, master.resource, params],
    queryFn: ({ signal }) => session.client.list(master, params, signal),
    retry: false,
    staleTime: 30000,
  })
  return { search, setSearch, filters, filter, page }
}
