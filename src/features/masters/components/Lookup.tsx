import { useInfiniteQuery } from '@tanstack/react-query'
import { SelectField } from '@/components/form/fields'
import { Button } from '@/components/ui/button'
import { items } from '../pages/item/content/master'
import { periods } from '../pages/period/content/master'
import type { Session } from '@/features/auth/pages/login/types'
import type { Lookup as LookupType } from '../types'
import { labelFor } from '../content/model'

export function Lookup({
  kind,
  session,
  value,
  onChange,
  filter = false,
  error,
}: {
  kind: LookupType
  session: Session
  value: string
  onChange: (v: string) => void
  filter?: boolean
  error?: string
}) {
  const master = kind === 'items' ? items : periods
  const label = filter ? 'Filter by item' : kind === 'items' ? 'Item' : 'Period'
  const query = useInfiniteQuery({
    queryKey: ['catalog', session.key, kind, 'lookup', filter],
    initialPageParam: 0,
    queryFn: ({ signal, pageParam }) =>
      session.client.list(
        master,
        { offset: pageParam, limit: 100, active: filter ? undefined : true },
        signal,
      ),
    getNextPageParam: (page, _, offset) => (page.more ? offset + 100 : undefined),
    retry: false,
  })
  const rows = query.data?.pages.flatMap((page) => page.rows) ?? []
  return (
    <div className={filter ? 'lm-filter min-w-0' : 'min-w-0'}>
      <SelectField
        label={label}
        aria-label={label}
        disabled={query.isPending}
        required={!filter}
        error={error}
        hint={
          !filter && !query.error && !query.isPending && !rows.length
            ? 'Create an active ' + master.singular + ' first.'
            : undefined
        }
        value={value}
        onChange={(event) => onChange(event.target.value)}
        options={[
          {
            value: '',
            label: query.isPending
              ? 'Loading…'
              : filter
                ? 'All items'
                : 'Choose ' + master.singular,
          },
          ...rows.map((row) => ({
            value: row.id,
            label: labelFor(master, row) + (row.active ? '' : ' (inactive)'),
          })),
        ]}
      />
      {query.hasNextPage && (
        <Button
          size="sm"
          variant="ghost"
          type="button"
          loading={query.isFetching}
          onClick={() => query.fetchNextPage()}
        >
          Load more {kind}
        </Button>
      )}
      {query.error ? (
        <p
          role="alert"
          className="lm-error"
        >
          {query.error.message}{' '}
          <button
            type="button"
            onClick={() => query.refetch()}
          >
            Retry
          </button>
        </p>
      ) : null}
    </div>
  )
}
