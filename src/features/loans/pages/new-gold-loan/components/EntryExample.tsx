import '@/components/form/compact-entry.css'
import './entry.css'
import { useId, useState, type ReactNode } from 'react'
import { Controller } from 'react-hook-form'
import {
  ArrowRight,
  SlidersHorizontal,
  RotateCcw,
  Plus,
  Trash2,
  Check,
  Scale,
  UserRound,
  Gem,
  Wallet,
  LockKeyhole,
} from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { useApprovals } from '@/features/approvals/pages/desk/hooks/use-approvals'
import { people } from '@/features/approvals/pages/desk/constants/options'
import { assigned } from '@/features/approvals/pages/desk/content/workflow'
import { operator } from '@/app/demo'
import { usePreference } from '@/app/use-preference'
import { displayDate } from '@/components/form/date-format'
import { AmountInWords } from '@/components/business/amount-in-words'
import { PaymentModeSelector, PuritySelector } from '@/components/business/loan-controls'
import { UnsavedChangesGuard } from '@/components/ui/unsaved-changes'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Select } from '@/components/ui/input'
import { Drawer, ConfirmDialog } from '@/components/ui/overlay'
import {
  CustomerSearch,
  CustomerCard,
  type Customer,
} from '@/components/business/customer'
import {
  CurrencyDisplay,
  WeightDisplay,
  FinancialSummary,
} from '@/components/business/finance'
import {
  CurrencyInput,
  DateField,
  InterestRateInput,
  SelectField,
  TextareaField,
  GoldWeightInput,
  TextField,
} from '@/components/form/fields'
import { useDisplaySettings } from '@/features/settings/pages/appearance/hooks/use-display'
import { FieldOrder } from '@/features/smart-form/components/FieldOrder'
import { FormSection } from '@/features/smart-form/components/FormSection'
import { navigateFields } from '@/features/smart-form/content/engine'
import { modes } from '@/features/smart-form/constants/options'
import { writeSession } from '@/features/smart-form/api/session'
import type { Mode } from '@/features/smart-form/types'
import { AddCustomer } from './AddCustomer'
import { items, paymentModes, purities } from '../constants/options'
import {
  fields,
  sections,
  keys,
  initialPiece,
  amount,
  needsReference,
  type Entry,
} from '../content/schema'
import { useSampleForm } from '../hooks/use-sample-form'
import { HelpTip } from '@/features/guidance/components/HelpTip'
import type { Topic } from '@/features/guidance/content/topics'

export function EntryExample({
  customers,
  preferred,
}: {
  customers: Customer[]
  preferred?: string
}) {
  const state = useSampleForm(customers, preferred)
  const {
    form,
    values,
    base,
    mode,
    setMode,
    pieces,
    progress,
    dirty,
    customer,
    all,
    net,
    save,
    apply,
    store,
    current,
  } = state
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form
  const [panel, show] = useState<'order' | 'customer' | 'review' | 'changes'>()
  const [replace, setReplace] = useState<{ active?: string; blank: boolean }>()
  const [collapsed, collapse] = useState<string[]>([])
  const [revision, refresh] = useState(0)
  const [order, reorder] = usePreference(
    'loan.fieldOrder',
    keys,
    (v) =>
      Array.isArray(v) && v.length === keys.length && keys.every((k) => v.includes(k)),
  )
  const privacy = useDisplaySettings((s) => s.settings.privacy)
  const { liveForm, approval, frozen, requestFor } = state
  const next = approval && assigned(approval)
  const locked = mode === 'Read only' || mode === 'Approval'
  const manager = ['Branch manager', 'Administrator'].includes(operator.role)
  const updateCustomer = (c: Customer | null) =>
    form.setValue('customer', c?.id ?? '', { shouldValidate: true })
  const controls: Record<keyof typeof fields, ReactNode> = {
    customer: (
      <CustomerSearch
        customers={all}
        onAddNew={() => show('customer')}
        value={customer ?? null}
        onChange={updateCustomer}
        error={errors.customer?.message}
      />
    ),
    date: (
      <Controller
        control={form.control}
        name="date"
        render={({ field }) => (
          <DateField
            label="Loan date"
            required
            name={field.name}
            value={field.value}
            onValueChange={field.onChange}
            onBlur={field.onBlur}
            ref={field.ref}
            error={errors.date?.message}
          />
        )}
      />
    ),
    item: (
      <SelectField
        label="Jewellery"
        options={items}
        {...register('item')}
      />
    ),
    purity: (
      <PuritySelector
        options={purities}
        {...register('purity')}
      />
    ),
    gross: (
      <GoldWeightInput
        label="Gross weight"
        {...register('gross')}
        error={errors.gross?.message}
      />
    ),
    deduction: (
      <GoldWeightInput
        label="Deduction"
        {...register('deduction')}
        error={errors.deduction?.message}
      />
    ),
    amount: (
      <CurrencyInput
        label="Loan amount"
        {...register('amount')}
        error={errors.amount?.message}
      />
    ),
    rate: (
      <InterestRateInput
        label="Interest rate"
        {...register('rate')}
        error={errors.rate?.message}
      />
    ),
    payment: (
      <PaymentModeSelector
        options={paymentModes}
        {...register('payment')}
      />
    ),
    reference: (
      <TextField
        label="Payment reference"
        required
        maxLength={45}
        {...register('reference')}
        error={errors.reference?.message}
      />
    ),
    notes: (
      <TextareaField
        label="Notes"
        rows={2}
        maxLength={500}
        placeholder="Add a sample note…"
        {...register('notes')}
      />
    ),
  }
  const helped: Partial<Record<keyof typeof fields, Topic>> = {
    purity: 'purity',
    gross: 'gross',
    deduction: 'deduction',
    amount: 'loanAmount',
    rate: 'rate',
    payment: 'paymentMode',
  }
  for (const key of keys) {
    const topic = helped[key]
    if (topic)
      controls[key] = (
        <div className="field-help">
          {controls[key]}
          <HelpTip
            field
            topic={topic}
          />
        </div>
      )
  }
  const rows = [
    {
      label: 'Jewellery',
      value:
        values.item +
        ' · ' +
        values.purity +
        (values.pieces.length ? ' + ' + values.pieces.length : ''),
    },
    { label: 'Net weight', value: net === null ? '—' : <WeightDisplay value={net} /> },
    { label: 'Payment mode', value: values.payment },
    { label: 'Loan date', value: displayDate(values.date) || '—' },
  ]
  const total = amount.test(values.amount) ? (
    <CurrencyDisplay value={values.amount} />
  ) : (
    '—'
  )
  const changes = keys
    .filter(
      (k) =>
        base[k] !== values[k] &&
        (k !== 'reference' || needsReference(values) || needsReference(base)),
    )
    .map((k) => ({ label: fields[k].label, before: base[k], after: values[k] }))
  for (let i = 0; i < Math.max(base.pieces.length, values.pieces.length); i++) {
    const piece = (v: Entry) =>
      v.pieces[i] ? Object.values(v.pieces[i]).join(' · ') : ''
    if (piece(base) !== piece(values))
      changes.push({
        label: 'Item ' + (i + 2),
        before: piece(base),
        after: piece(values),
      })
  }
  function load(next: { active?: string; blank: boolean }) {
    if (apply({ ...store, ...next, active: next.active })) {
      refresh((n) => n + 1)
      collapse([])
    }
  }
  const request = (next: { active?: string; blank: boolean }) =>
    dirty ? setReplace(next) : load(next)
  const formId = useId()
  const submit = (action: () => void) =>
    handleSubmit(action, () => {
      collapse([])
      requestAnimationFrame(() =>
        document
          .getElementById(formId)
          ?.querySelector<HTMLElement>('[aria-invalid=true]')
          ?.focus(),
      )
    })
  const close = () => show(undefined)
  const icons = [UserRound, Gem, Wallet]
  return (
    <div className="smart-entry compact-entry">
      {preferred && state.recovered && customer?.id !== preferred && (
        <p
          role="status"
          className="mb-4 rounded-xl border border-border bg-accent p-4 text-xs text-accent-foreground"
        >
          Your unfinished draft is still open. Save or reset it, or choose {preferred} as
          the customer.
        </p>
      )}
      <Card className="entry-bar">
        <div className="entry-meter">
          <div className="entry-line">
            <strong>{progress}% complete</strong>
            <span>
              {state.status || approval?.status || current?.decision || 'Sample entry'}
            </span>
          </div>
          <progress
            max="100"
            value={progress}
          />
        </div>
        <Select
          aria-label="Form mode"
          disabled={frozen}
          value={mode}
          onChange={(e) => {
            const next = e.target.value as Mode
            if (next === 'Create' && current) request({ blank: true })
            else setMode(next)
          }}
        >
          {modes
            .filter((m) => m !== 'Approval' || manager)
            .map((m) => (
              <option key={m}>{m}</option>
            ))}
        </Select>
        {store.items.length > 0 && (
          <Select
            aria-label="Saved examples"
            value={store.active ?? ''}
            onChange={(e) =>
              request({ active: e.target.value || undefined, blank: true })
            }
          >
            <option value="">New entry</option>
            {store.items.map((item, i) => (
              <option
                key={item.id}
                value={item.id}
              >
                {requestFor(item.id)?.reference ?? item.entry.customer} ·{' '}
                {requestFor(item.id)?.status ?? item.decision} #{store.items.length - i}
              </option>
            ))}
          </Select>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={() => show('order')}
        >
          <SlidersHorizontal size={14} />
          Fields
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setReplace({ blank: false })}
        >
          <RotateCcw size={14} />
          Reset example
        </Button>
      </Card>
      {approval && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-accent p-4 text-xs text-accent-foreground">
          <strong>
            {approval.reference} · {approval.status}
          </strong>
          {next && <span>Next · {people[next].name}</span>}
          {approval.status === 'Returned' && (
            <p className="wrap-anywhere">
              {privacy ? 'Review note hidden' : approval.history.at(-1)?.note} · Correct
              the entry and resubmit.
            </p>
          )}
          <Link
            className="ml-auto font-semibold underline"
            to="/approvals"
            onClick={() => useApprovals.setState({ focus: approval.id })}
          >
            Open approval desk
          </Link>
          {frozen && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => request({ blank: true })}
            >
              New entry
            </Button>
          )}
        </div>
      )}
      <form
        className="form-rows"
        id={formId}
        noValidate
        onKeyDown={navigateFields}
        onSubmit={submit(() => show('review'))}
      >
        <div className="entry-layout">
          <div
            className="entry-stack"
            key={revision}
          >
            {sections.map((section, i) => {
              const Icon = icons[i]
              const hidden = collapsed.includes(section)
              return (
                <FormSection
                  key={section}
                  icon={Icon}
                  section={section}
                  fields={fields}
                  controls={controls}
                  order={order}
                  values={values}
                  mode={mode}
                  role={operator.role}
                  collapsed={hidden}
                  toggle={() =>
                    collapse(
                      hidden
                        ? collapsed.filter((s) => s !== section)
                        : [...collapsed, section],
                    )
                  }
                >
                  {i === 1 && (
                    <>
                      {pieces.fields.map((piece, index) => (
                        <fieldset
                          key={piece.id}
                          disabled={locked}
                          className="entry-piece"
                        >
                          <div className="entry-line">
                            <strong>Item {index + 2}</strong>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => pieces.remove(index)}
                            >
                              <Trash2 size={13} />
                              Remove item
                            </Button>
                          </div>
                          <div className="entry-fields">
                            <SelectField
                              label="Jewellery"
                              options={items}
                              {...register(`pieces.${index}.item`)}
                            />
                            <PuritySelector
                              options={purities}
                              {...register(`pieces.${index}.purity`)}
                            />
                            <GoldWeightInput
                              label="Gross weight"
                              {...register(`pieces.${index}.gross`)}
                              error={errors.pieces?.[index]?.gross?.message}
                            />
                            <GoldWeightInput
                              label="Deduction"
                              {...register(`pieces.${index}.deduction`)}
                              error={errors.pieces?.[index]?.deduction?.message}
                            />
                          </div>
                        </fieldset>
                      ))}
                      <div className="entry-line entry-net">
                        <Button
                          variant="outline"
                          size="sm"
                          type="button"
                          disabled={locked}
                          onClick={() => pieces.append(initialPiece)}
                        >
                          <Plus size={14} />
                          Add jewellery
                        </Button>
                        <span className="flex items-center gap-2">
                          <Scale size={15} />
                          Net weight {net === null ? '—' : <WeightDisplay value={net} />}
                        </span>
                      </div>
                    </>
                  )}
                </FormSection>
              )
            })}
          </div>
          <aside className="entry-stack">
            <Card>
              {customer ? (
                <CustomerCard customer={customer} />
              ) : (
                <p>Choose a customer to see their details.</p>
              )}
            </Card>
            <Card className="overflow-hidden p-0">
              <div className="entry-summary bg-sidebar text-sidebar-foreground">
                <div className="mb-2 text-xs">Requested amount</div>
                <div className="text-lg font-bold wrap-anywhere">{total}</div>
                {!privacy && <AmountInWords value={values.amount} />}
              </div>
              <div className="entry-summary">
                <FinancialSummary rows={rows} />
                <Button
                  type="submit"
                  className="mt-3 w-full"
                >
                  Review example
                  <ArrowRight size={16} />
                </Button>
              </div>
            </Card>
            <p className="text-xs text-muted-foreground">
              Enter moves forward · Shift + Enter moves back · Ctrl / ⌘ + S saves in this
              tab.
            </p>
          </aside>
        </div>
        <div className="entry-footer">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => show('changes')}
          >
            Changes ({changes.length})
          </Button>
          {locked ? (
            <span className="flex items-center gap-2 text-xs">
              <LockKeyhole size={14} />
              {mode}
            </span>
          ) : null}
          {liveForm && !frozen && mode !== 'Read only' && (
            <Button
              size="sm"
              type="button"
              variant="outline"
              onClick={submit(() => save('Saved', false, true))}
            >
              <Check size={14} />
              {approval ? 'Resubmit for approval' : 'Submit for approval'}
            </Button>
          )}
          {!liveForm && mode === 'Approval' && manager ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={submit(() => save('Returned'))}
              >
                Send back
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={submit(() => save('Approved'))}
              >
                <Check size={14} />
                Approve example
              </Button>
            </>
          ) : (
            !locked && (
              <>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={submit(() => {
                    save('Saved', true)
                    refresh((n) => n + 1)
                  })}
                >
                  Save and new
                </Button>
                <Button
                  type="button"
                  data-save
                  size="sm"
                  onClick={submit(() => save('Saved'))}
                >
                  Save and continue
                </Button>
              </>
            )
          )}
        </div>
      </form>
      <UnsavedChangesGuard
        dirty={dirty}
        onDiscard={() => writeSession(state.key + '.draft')}
      />
      {panel === 'order' && (
        <FieldOrder
          fields={fields}
          order={order}
          change={reorder}
          close={close}
        />
      )}
      {panel === 'customer' && (
        <AddCustomer
          customers={all}
          close={close}
          save={state.add}
        />
      )}
      <Drawer
        open={panel === 'review' || panel === 'changes'}
        onOpenChange={(v) => {
          if (!v) close()
        }}
        title={panel === 'review' ? 'Review example' : 'Compare changes'}
        description="Sample only. No loan will be created."
      >
        {panel === 'review' ? (
          <>
            {customer && <CustomerCard customer={customer} />}
            <FinancialSummary
              rows={[
                ...rows,
                ...values.pieces.map((p, i) => ({
                  label: 'Item ' + (i + 2),
                  value:
                    p.item +
                    ' · ' +
                    p.purity +
                    ' · ' +
                    (privacy ? '••••' : p.gross + ' − ' + p.deduction + ' gm'),
                })),
                { label: 'Interest rate', value: values.rate + '%' },
                { label: 'Amount', value: total },
                ...(needsReference(values)
                  ? [
                      {
                        label: 'Payment reference',
                        value: privacy ? '••••' : values.reference,
                      },
                    ]
                  : []),
                { label: 'Notes', value: privacy ? '••••' : values.notes || '—' },
              ]}
            />
          </>
        ) : (
          <>
            <div className="entry-diff">
              <strong>Field</strong>
              <strong>Before</strong>
              <strong>After</strong>
            </div>
            {changes.map((c) => (
              <div
                className="entry-diff"
                key={c.label}
              >
                <strong>{c.label}</strong>
                <span>{privacy ? '••••' : c.before || '—'}</span>
                <span>{privacy ? '••••' : c.after || '—'}</span>
              </div>
            ))}
            {!changes.length && <p>No changes since the last save.</p>}
          </>
        )}
        <Button
          onClick={close}
          className="mt-4 w-full"
        >
          Back to form
        </Button>
      </Drawer>
      <ConfirmDialog
        open={!!replace}
        onOpenChange={(v) => {
          if (!v) setReplace(undefined)
        }}
        title={
          replace?.active || replace?.blank ? 'Replace current entry?' : 'Reset example?'
        }
        description="This replaces the current draft. Saved examples remain available in this tab."
        confirmLabel={replace?.active || replace?.blank ? 'Replace' : 'Reset'}
        onConfirm={() => {
          if (replace) load(replace)
        }}
      />
    </div>
  )
}
