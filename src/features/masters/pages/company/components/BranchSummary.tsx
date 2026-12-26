import { useQuery } from '@tanstack/react-query'
import type { Session } from '@/features/auth/pages/login/types'
import { Store } from 'lucide-react'
import { branches } from '../../branch/content/master'
export function BranchSummary({
  companyId,
  session,
}: {
  companyId: string
  session: Session
}) {
  const list = useQuery({
    queryKey: ['catalog', session.key, 'branches', 'summary', companyId],
    queryFn: ({ signal }) =>
      session.client.list(branches, { parentId: companyId, offset: 0, limit: 5 }, signal),
    retry: false,
  })
  return (
    <section className="lm-related">
      <h4>
        <Store size={16} />
        Linked branches
      </h4>
      {list.error ? (
        <p role="alert">{list.error.message}</p>
      ) : list.isPending ? (
        'Loading…'
      ) : !list.data?.rows.length ? (
        'No linked branches yet.'
      ) : (
        <>
          {list.data.rows.map((row) => (
            <div key={row.id}>
              <span>
                <b>{row.code}</b> · {row.name}
              </span>
              <span
                className="lm-status"
                data-active={row.active}
              >
                {row.active ? 'Active' : 'Inactive'}
              </span>
            </div>
          ))}
          {list.data.more && (
            <small>
              Showing the first five. Filter by company in Branch master to see all.
            </small>
          )}
        </>
      )}
    </section>
  )
}
