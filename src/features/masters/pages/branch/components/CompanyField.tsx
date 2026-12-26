import { SelectField } from '@/components/form/fields'
import type { Session } from '@/features/auth/pages/login/types'
import { useCompanies } from '../../company/hooks/use-companies'

export function CompanyField({
  session,
  value,
  onChange,
  error,
  filter = false,
}: {
  session: Session
  value: string
  onChange: (value: string) => void
  error?: string
  filter?: boolean
}) {
  const query = useCompanies(session)
  const rows = query.data?.filter((r) => filter || r.active) ?? []
  const title = filter ? 'Filter by company' : 'Company'
  return (
    <div className={filter ? 'lm-filter min-w-0' : 'min-w-0'}>
      <SelectField
        label={title}
        aria-label={title}
        disabled={query.isPending || !!query.error}
        required={!filter}
        error={error}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        hint={
          filter || query.error || query.isPending
            ? undefined
            : rows.length
              ? 'Company is fixed after saving.'
              : 'Create or activate a company first.'
        }
        options={[
          {
            value: '',
            label: query.isPending
              ? 'Loading companies…'
              : filter
                ? 'All companies'
                : 'Choose company',
          },
          ...rows.map((row) => ({
            value: row.id,
            label: row.name + ' · ' + row.code + (row.active ? '' : ' (inactive)'),
          })),
        ]}
      />
      {query.error ? (
        <p
          className="lm-error"
          role="alert"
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
