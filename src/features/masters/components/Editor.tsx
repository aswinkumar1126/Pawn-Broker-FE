import { useEffect, useImperativeHandle, type Ref, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useBlocker } from '@tanstack/react-router'
import { Save, Maximize2, Minimize2, LockKeyhole, History, Info } from 'lucide-react'
import { toast } from 'sonner'
import { Drawer, Modal } from '@/components/ui/overlay'
import {
  CurrencyInput,
  DateField,
  InterestRateInput,
  NumberField,
  PercentageInput,
  SelectField,
  TextField,
} from '@/components/form/fields'
import { navigateFields } from '@/features/smart-form/content/engine'
import { Button } from '@/components/ui/button'
import { useTabs } from '@/features/workspace/hooks/use-tabs'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { initialDraft, prepare, labelFor } from '../content/model'
import type { Master, MasterRow, Draft, Field } from '../types'
import type { Session } from '@/features/auth/pages/login/types'
import { Lookup } from './Lookup'
import { Example } from '../pages/appraisal-range/components/Example'
import { CompanyField } from '../pages/branch/components/CompanyField'
import { BranchSummary } from '../pages/company/components/BranchSummary'
import { cell } from '../content/cell'

const numericControls = {
  currency: CurrencyInput,
  interest: InterestRateInput,
  percentage: PercentageInput,
}

export type EntryGuard = (replace: () => void) => void
type Props = {
  guard?: Ref<EntryGuard>
  autoFocus?: boolean
  onStart?: () => void
  master: Master
  session: Session
  id: string
  editing: boolean
  onEdit?: () => void
  close: () => void
  masked: boolean
  companies?: MasterRow[]
  parent?: string
}
export function Editor(props: Props) {
  const { master, id, session, close } = props
  const detail = useQuery({
    queryKey: ['catalog', session.key, master.resource, 'detail', id],
    queryFn: ({ signal }) => session.client.detail(master, id, signal),
    enabled: id !== 'new',
    retry: false,
    refetchOnWindowFocus: false,
    gcTime: 0,
  })
  if (id !== 'new' && !detail.data) {
    const loading = (
      <section
        className="lm-card"
        aria-label={master.title}
      >
        {detail.error ? (
          <p role="alert">
            {detail.error.message}{' '}
            <Button
              variant="outline"
              onClick={() => detail.refetch()}
            >
              Retry
            </Button>
          </p>
        ) : (
          <p role="status">Loading record…</p>
        )}
        <Button
          variant="ghost"
          onClick={close}
        >
          Cancel
        </Button>
      </section>
    )
    if (props.editing) return loading
    return (
      <Drawer
        open
        title={master.title}
        onOpenChange={(v) => {
          if (!v) close()
        }}
      >
        {loading}
      </Drawer>
    )
  }
  return (
    <Form
      {...props}
      initial={detail.data}
    />
  )
}
function Form({
  master,
  session,
  initial,
  guard,
  autoFocus,
  onStart,
  editing,
  onEdit,
  close,
  masked,
  companies,
  parent,
}: Props & { initial?: MasterRow }) {
  const display = useDisplay()
  const cache = useQueryClient()
  const [row, setRow] = useState(initial)
  const [full, expand] = useState(false)
  const [prompt, ask] = useState<'discard' | 'status'>()
  const [error, message] = useState('')
  const [errors, issues] = useState<Draft>({})
  const [saving, busy] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const heading = useRef<HTMLDivElement>(null)
  const [revision, reset] = useState(0)
  const empty = (): Draft => ({
    ...initialDraft(master),
    ...(parent ? { companyId: parent } : {}),
  })
  const [values, set] = useState(() =>
    initial ? initialDraft(master, initial) : empty(),
  )
  const [dirty, changed] = useState(false)
  const path = `/masters/${master.resource}` as const
  const readOnly = !!session.readOnly[master.area ?? 'lending'] || masked
  const company = companies?.find((c) => c.id === row?.companyId)
  const companyLabel = company ? company.name + ' (' + company.code + ')' : row?.companyId
  const tabsEnabled = useTabs((state) => state.enabled)
  useBlocker({
    disabled: tabsEnabled || !dirty,
    enableBeforeUnload: false,
    shouldBlockFn: ({ current, next }) =>
      current.pathname !== next.pathname &&
      !window.confirm('Discard unsaved changes and leave this page?'),
  })
  useEffect(() => {
    if (!editing || (!autoFocus && !revision)) return
    const frame = requestAnimationFrame(() => {
      const first = form.current?.querySelector<HTMLElement>(
        'input:not(:disabled),select:not(:disabled)',
      )
      first?.focus({ preventScroll: true })
      heading.current?.scrollIntoView({ block: 'nearest' })
    })
    return () => cancelAnimationFrame(frame)
  }, [editing, revision, autoFocus])
  const statusAction = row?.active ? 'Deactivate' : 'Activate'
  useEffect(() => {
    if (!dirty) return
    const prevent = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = true
    }
    const mark = useTabs.getState().mark
    mark(path, true)
    window.addEventListener('beforeunload', prevent)
    return () => {
      mark(path, false)
      window.removeEventListener('beforeunload', prevent)
    }
  }, [dirty, path])
  const replacement = useRef<(() => void) | undefined>(undefined)
  useImperativeHandle(
    guard,
    () => (replace) => {
      if (saving) return
      if (!dirty) {
        replace()
        return
      }
      replacement.current = replace
      ask('discard')
    },
    [saving, dirty],
  )
  function dismiss() {
    replacement.current = undefined
    if (!saving) {
      if (dirty) ask('discard')
      else close()
    }
  }
  function update(name: string, value: string) {
    if (!dirty) onStart?.()
    changed(true)
    set((old) => ({ ...old, [name]: value }))
    issues((old) => ({ ...old, [name]: '' }))
    message('')
  }
  async function submit(action: 'save' | 'continue' | 'new' | 'status') {
    if (saving || readOnly) return
    const { errors, data } = prepare(master, values)
    if (
      !row &&
      master.resource === 'branches' &&
      !companies?.some((c) => c.id === data.companyId && c.active)
    )
      errors.companyId = 'Select an active company.'
    if (action !== 'status' && Object.keys(errors).length) {
      issues(errors)
      heading.current?.scrollIntoView({ block: 'start' })
      return
    }
    ask(undefined)
    busy(true)
    message('')
    try {
      let saved: MasterRow | undefined
      if (action === 'status' && row) {
        await session.client.changeStatus(master.resource, row.id, !row.active)
        toast.success(row.active ? 'Record deactivated' : 'Record activated')
      } else {
        saved = await session.client.save(master, data, row?.id)
        toast.success(row ? 'Changes saved' : 'Record created')
      }
      changed(false)
      void cache.invalidateQueries({
        queryKey: ['catalog', session.key],
        predicate: (q) => q.queryKey[3] !== 'detail',
      })
      if (action === 'save' || action === 'status') {
        close()
        return
      }
      const next = action === 'new' ? undefined : saved
      setRow(next)
      set(next ? initialDraft(master, next) : empty())
      issues({})
      reset((i) => i + 1)
      heading.current?.scrollIntoView({ block: 'start' })
    } catch (err) {
      message(err instanceof Error ? err.message : 'Unable to save this record.')
      heading.current?.scrollIntoView({ block: 'start' })
    } finally {
      busy(false)
    }
  }
  function control(field: Field) {
    const { kind, label, name, hint, fixed, digits } = field
    const value = values[name],
      error = errors[name]
    const change = (value: string) => update(name, value)
    if (row && fixed)
      return (
        <div className="lm-fixed">
          <span>
            <LockKeyhole size={13} />
            {label}
          </span>
          <strong>
            {kind === 'companies'
              ? companyLabel
              : kind === 'items'
                ? row.itemName
                : kind === 'periods'
                  ? row.periodName
                  : value === 'GRAM'
                    ? 'Grams (gm)'
                    : 'Pieces (pcs)'}
          </strong>
        </div>
      )
    if (kind === 'companies')
      return (
        <CompanyField
          session={session}
          value={value}
          onChange={change}
          error={error}
        />
      )
    if (kind === 'items' || kind === 'periods')
      return (
        <Lookup
          kind={kind}
          value={value}
          session={session}
          onChange={change}
          error={error}
        />
      )
    const common = { label, value, error, required: !field.optional }
    if (kind === 'date')
      return (
        <DateField
          {...common}
          name={name}
          onValueChange={change}
          min="0001-01-01"
        />
      )
    const attributes = { ...common, name, hint, 'aria-label': label }
    if (kind === 'unit')
      return (
        <SelectField
          {...attributes}
          options={[
            { label: 'Grams (gm)', value: 'GRAM' },
            { label: 'Pieces (pcs)', value: 'PCS' },
          ]}
          onChange={(event) => change(event.target.value)}
        />
      )
    if (kind === 'decimal') {
      const NumericInput = field.numericControl
        ? numericControls[field.numericControl]
        : NumberField
      return (
        <NumericInput
          {...attributes}
          precision={digits ?? 0}
          min={field.min ?? 0}
          max={field.max}
          maxLength={22}
          inputMode={digits ? 'decimal' : 'numeric'}
          onChange={(event) => change(event.target.value)}
        />
      )
    }
    return (
      <TextField
        {...attributes}
        maxLength={kind === 'code' ? 40 : 160}
        onChange={(event) => {
          const text = event.target.value
          change(
            kind === 'code'
              ? text.replace(/[a-z]/g, (letter) => letter.toUpperCase())
              : text,
          )
        }}
      />
    )
  }
  const title = (editing ? (row ? 'Edit ' : 'Add ') : 'View ') + master.singular
  const content = (
    <>
      <div
        className="lm-editor"
        data-full={full}
        ref={heading}
      >
        <div className="lm-line">
          {editing && (
            <div className="lm-page-title">
              <span>
                <master.icon size={19} />
              </span>
              <h2>{title}</h2>
            </div>
          )}
          <span
            className="lm-status"
            data-active={row?.active ?? true}
          >
            {row ? (row.active ? 'Active' : 'Inactive') : 'New · Active'}
          </span>
          <Button
            variant="ghost"
            size="sm"
            title={full ? 'Exit fullscreen' : 'Fullscreen'}
            onClick={() => expand(!full)}
          >
            {full ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            <span className="sr-only">{full ? 'Exit fullscreen' : 'Fullscreen'}</span>
          </Button>
        </div>
        {error && (
          <p
            className="lm-error"
            role="alert"
          >
            {error}
          </p>
        )}
        {masked ? (
          <p>Amounts hidden in privacy mode.</p>
        ) : editing ? (
          <form
            ref={form}
            key={revision}
            className="form-rows"
            noValidate
            onKeyDown={navigateFields}
            onSubmit={(e) => {
              e.preventDefault()
              // A partial optional date maps to an empty value until the mask is complete.
              const invalidDate = e.currentTarget.querySelector<HTMLInputElement>(
                '[data-date-input]:invalid:not(:placeholder-shown)',
              )
              if (invalidDate?.validity.customError) {
                invalidDate.reportValidity()
                return
              }
              const button = (e.nativeEvent as SubmitEvent).submitter
              const mode = button?.getAttribute('value')
              void submit(mode === 'continue' || mode === 'new' ? mode : 'save')
            }}
          >
            <fieldset
              disabled={saving || readOnly}
              className="lm-fields"
              data-wide={editing}
            >
              {master.fields.map((field) => (
                <div key={field.name}>{control(field)}</div>
              ))}
            </fieldset>
            {master.resource === 'ranges' && (
              <>
                {' '}
                <Example values={values} />{' '}
                <p className="lm-tip">
                  <Info size={16} />
                  Start dates and lower amounts are included. The end date is excluded and
                  can be blank. Active rules for the same item and period cannot overlap
                  in both dates and amounts.
                </p>
              </>
            )}
            <div className="lm-actions">
              <Button
                type="submit"
                size="sm"
                data-save
                value="save"
                loading={saving}
                disabled={readOnly}
              >
                <Save size={15} /> Save
              </Button>
              <Button
                type="submit"
                size="sm"
                value="continue"
                variant="outline"
                disabled={saving || readOnly}
              >
                Save and continue
              </Button>
              <Button
                type="submit"
                size="sm"
                value="new"
                variant="outline"
                disabled={saving || readOnly}
              >
                Save and new
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={saving}
                onClick={dismiss}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          row && (
            <>
              <h3>{labelFor(master, row)}</h3>
              <dl>
                {master.columns.map((field) => (
                  <div key={field.name}>
                    <dt>{field.label}</dt>
                    <dd>
                      {field.name === 'companyName'
                        ? companyLabel
                        : cell(field, row, display)}
                    </dd>
                  </div>
                ))}
              </dl>
              {master.resource === 'companies' && (
                <BranchSummary
                  companyId={row.id}
                  session={session}
                />
              )}
              <h4>
                <History size={15} />
                Record history
              </h4>
              <dl>
                {[
                  ['Created', 'createdTime'],
                  ['Created by', 'createdByUserId'],
                  ['Last update', 'updatedTime'],
                  ['Updated by', 'userId'],
                ].map(([label, key]) => {
                  const value = String(row[key] ?? '')
                  return (
                    <div key={key}>
                      <dt>{label}</dt>
                      <dd>
                        {value &&
                        key.endsWith('Time') &&
                        Number.isFinite(Date.parse(value))
                          ? display.timestamp(value)
                          : value || '—'}
                      </dd>
                    </div>
                  )
                })}
              </dl>
              {!readOnly && (
                <div className="lm-actions">
                  <Button
                    disabled={saving}
                    onClick={onEdit}
                  >
                    Edit {master.singular}
                  </Button>
                  <Button
                    variant="outline"
                    loading={saving}
                    onClick={() => ask('status')}
                  >
                    {statusAction}
                  </Button>
                </div>
              )}
            </>
          )
        )}
      </div>
      {prompt && (
        <Modal
          open
          onOpenChange={(v) => {
            if (!v) ask(undefined)
          }}
          title={
            prompt === 'discard'
              ? 'Discard unsaved changes?'
              : statusAction + ' ' + master.singular + '?'
          }
          description={
            prompt === 'discard'
              ? 'Your edits will be lost.'
              : row
                ? labelFor(master, row) +
                  (row.active
                    ? ' will leave the active catalog. Its history will remain available.'
                    : ' will return to the active catalog.')
                : ''
          }
        >
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => ask(undefined)}
            >
              Cancel
            </Button>
            <Button
              variant={prompt === 'discard' || row?.active ? 'danger' : 'primary'}
              onClick={() => {
                if (prompt === 'discard') (replacement.current ?? close)()
                else void submit('status')
              }}
            >
              {prompt === 'discard'
                ? 'Discard changes'
                : 'Confirm ' + statusAction.toLowerCase()}
            </Button>
          </div>
        </Modal>
      )}
    </>
  )
  if (!editing)
    return (
      <Drawer
        open
        wide={full}
        title={title}
        onOpenChange={(value) => {
          if (!value) dismiss()
        }}
      >
        {content}
      </Drawer>
    )
  return (
    <section
      className="lm-page-editor"
      aria-label={title}
      data-full={full}
      onKeyDown={(event) => {
        if (
          event.key !== 'Escape' ||
          event.defaultPrevented ||
          prompt ||
          document.querySelector('[role=dialog],[role=listbox],[role=menu]')
        )
          return
        if (full) expand(false)
        else dismiss()
      }}
    >
      <div className="lm-card">{content}</div>
    </section>
  )
}
