import { useState, useContext } from 'react'
import { useWatch, useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { Customer } from '@/components/business/customer'
import { useApprovals } from '@/features/approvals/pages/desk/hooks/use-approvals'
import { application } from '@/features/approvals/pages/desk/content/application'
import { useWorkspace } from '@/app/workspace'
import { TabContext } from '@/features/workspace/hooks/tab-context'
import { formKey, readSession, writeSession } from '@/features/smart-form/api/session'
import { useDraft } from '@/features/smart-form/hooks/use-draft'
import type { Mode, FieldRule } from '@/features/smart-form/types'
import { toast } from 'sonner'
import { session, draft } from '../api/entries'
import {
  fields,
  draftSchema,
  initial,
  validation,
  totalWeight,
  keys,
  needsReference,
  type Entry,
} from '../content/schema'
import { z } from 'zod'

export function useSampleForm(customers: Customer[], preferred?: string) {
  const branch = useWorkspace((s) => s.branch)
  const page = useContext(TabContext) ?? '/loans/new'
  const key = formKey(branch.costId, page)
  const [store, setStore] = useState<z.infer<typeof session>>(() => {
    const saved = readSession(key, session) ?? { items: [], blank: false }
    // Starting from a customer opens a new entry, unless a draft is waiting.
    return preferred && !readSession(key + '.draft', draft)
      ? { ...saved, active: undefined }
      : saved
  })
  const [pending] = useState(() => readSession(key + '.draft', draft))
  const first = preferred ?? customers[0]?.id ?? ''
  const current = store.items.find((item) => item.id === store.active)
  const liveForm = page === '/loans/new'
  const requests = useApprovals((s) => s.book.requests)
  const requestFor = (id: string) =>
    liveForm ? requests.find((r) => r.id === id) : undefined
  const approval = current && requestFor(current.id)
  const frozen = !!approval && approval.status !== 'Returned'
  const base =
    current?.entry ??
    (store.blank ? { ...blank(), customer: preferred ?? '' } : initial(first))
  const [added, setAdded] = useState<Customer[]>(pending?.added ?? current?.added ?? [])
  const [editing, setMode] = useState<Mode>(current ? 'Edit' : 'Create')
  const mode = frozen ? 'Read only' : editing
  const form = useForm<Entry>({
    resolver: zodResolver(validation),
    defaultValues: pending?.entry ?? base,
    mode: 'onBlur',
  })
  const pieces = useFieldArray({ control: form.control, name: 'pieces' })
  const values = useWatch({ control: form.control }) as Entry
  const existing = store.items.flatMap((item) => item.added)
  const all = Array.from(
    new Map([...customers, ...existing, ...added].map((c) => [c.id, c])).values(),
  )
  const customer = all.find((c) => c.id === values.customer)
  const dirty =
    JSON.stringify(draftSchema.parse(values)) !== JSON.stringify(draftSchema.parse(base))
  const status = useDraft(
    key,
    { entry: values, added, active: store.active },
    dirty,
    !!pending,
  )
  const errors = validation.safeParse(values)
  const visible = keys.filter((k) => {
    const rule: FieldRule<Entry> = fields[k]
    return rule.required !== false && (!rule.visible || rule.visible(values))
  })
  const required = visible.length + values.pieces.length * 4
  const missing = errors.success
    ? 0
    : new Set(errors.error.issues.map((error) => error.path.join('.'))).size
  const progress = Math.max(0, Math.round((100 * (required - missing)) / required))
  function blank(): Entry {
    return { ...initial(''), date: '', gross: '', deduction: '0', amount: '', rate: '' }
  }
  function apply(next: typeof store) {
    if (!writeSession(key, next)) {
      toast.error('Session storage unavailable. Your edits are still open.')
      return false
    }
    setStore(next)
    const selected = next.items.find((item) => item.id === next.active)
    setAdded(selected?.added ?? [])
    form.reset(
      selected?.entry ??
        (next.blank ? { ...blank(), customer: preferred ?? '' } : initial(first)),
    )
    setMode(selected ? 'Edit' : 'Create')
    writeSession(key + '.draft')
    return true
  }
  function save(
    decision: 'Saved' | 'Approved' | 'Returned',
    another = false,
    send = false,
  ) {
    if (frozen || (liveForm && decision !== 'Saved')) return
    if (!customer) return
    const entry = {
      ...values,
      reference: needsReference(values) ? values.reference.trim() : '',
    }
    const id = current?.id ?? crypto.randomUUID()
    if (
      store.items.some(
        (other) =>
          other.id !== id &&
          ((entry.reference &&
            other.entry.reference.toLowerCase() === entry.reference.toLowerCase()) ||
            JSON.stringify(draftSchema.parse(entry)) ===
              JSON.stringify(draftSchema.parse(other.entry))),
      )
    ) {
      toast.error('This entry or payment reference already exists in this session.')
      return
    }
    const item = {
      id,
      entry,
      decision,
      added: draft.parse({
        entry,
        added: all.filter((c) => c.id === entry.customer && c.id.startsWith('DEMO-')),
      }).added,
    }
    if (
      apply({
        items: [item, ...store.items.filter((i) => i.id !== id)],
        active: another ? undefined : id,
        blank: another,
      })
    ) {
      if (send && liveForm) {
        const reference = approval?.reference ?? 'APP-' + id.slice(0, 6).toUpperCase()
        if (
          useApprovals
            .getState()
            .send({ id, reference, kind: 'New loan' }, application(entry, customer.label))
        ) {
          toast.success(reference + ' submitted to the approval desk.', {
            position: 'top-right',
          })
        }
        return
      }
      if (!another && decision !== 'Saved') setMode('Read only')
      toast.success(decision + ' in this demo session.', { position: 'top-right' })
    }
  }
  return {
    form,
    base,
    mode,
    liveForm,
    frozen,
    approval,
    requestFor,
    setMode,
    pieces,
    values,
    all,
    customer,
    dirty,
    recovered: !!pending,
    status,
    progress,
    save,
    current,
    store,
    apply,
    key,
    net: totalWeight(values),
    add: (item: Customer) => {
      setAdded([...added, item])
      form.setValue('customer', item.id)
    },
  }
}
