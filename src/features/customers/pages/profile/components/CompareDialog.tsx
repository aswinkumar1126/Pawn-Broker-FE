import { useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { CustomerSearch } from '@/components/business/customer'
import { KycStatusBadge } from '@/components/business/finance'
import { MobileStatusBadge } from '@/components/business/mobile-status'
import { useWorkspace } from '@/app/workspace'
import { Modal } from '@/components/ui/overlay'
import {
  useDisplay,
  useDisplaySettings,
} from '@/features/settings/pages/appearance/hooks/use-display'
import { weightUnit } from '@/lib/weight'
import { identityOf } from '../content/alerts'
import { useCustomerLoans } from '../hooks/use-customer-list'
import { useAlerts, useProfile } from '../hooks/use-profile'
import type { Profile } from '../types'
import { CustomerLink } from './CustomerLink'
import { CustomerPhoto } from './CustomerPhoto'
import './profile.css'

export const compareLimit = 4
type Row = [string, (profile: Profile, alerts: number) => ReactNode]

function useRows(): Row[] {
  const format = useDisplay()
  const privacy = useDisplaySettings((s) => s.settings.privacy)
  const hide = (text: string) => (privacy ? '••••••' : text)
  return [
    ['Phone', (p) => format.phone(p.customer.phone)],
    ['KYC', (p) => <KycStatusBadge status={p.customer.kyc} />],
    [
      'Mobile',
      (p) => (
        <MobileStatusBadge
          compact
          status={p.customer.mobileStatus}
        />
      ),
    ],
    ['Identity number', (p) => identityOf(p) || 'Missing'],
    ['Address', (p) => hide(p.record.details.address)],
    ['Customer since', (p) => format.day(p.since)],
    ['Last visit', (p) => format.day(p.visited)],
    ['Active loans', (p) => p.totals.loans],
    ['Principal left', (p) => format.money(p.totals.principal)],
    ['Interest due', (p) => format.money(p.totals.interest)],
    ['Outstanding', (p) => <strong>{format.money(p.totals.total)}</strong>],
    ['Interest paid', (p) => format.money(p.totals.paid)],
    ['Pledged gold', (p) => format.weight(p.totals.weight) + ' ' + weightUnit],
    ['Past loans', (p) => p.holdings.filter((h) => h.closed).length],
    ['Alerts', (_, alerts) => alerts],
  ]
}

function Column({ id, remove }: { id: string; remove: () => void }) {
  const loan = useWorkspace((s) => s.branch.loans).find((l) => l.customer.id === id)!
  const profile = useProfile(loan)
  const alerts = useAlerts(profile).length
  const format = useDisplay()
  const rows = useRows()
  const name = format.customer(profile.customer.label)
  return (
    <div
      className="c360-column"
      role="group"
      aria-label={id}
    >
      <div>
        <CustomerPhoto
          name={profile.customer.label}
          photo={profile.record.photos.face}
        />
        <CustomerLink id={id}>
          {name}
          <small>{id}</small>
        </CustomerLink>
        <button
          aria-label={'Remove ' + id}
          onClick={remove}
        >
          <X size={15} />
        </button>
      </div>
      {rows.map(([label, render]) => (
        <div key={label}>
          <span>{label}</span>
          {render(profile, alerts)}
        </div>
      ))}
    </div>
  )
}

export function CompareDialog({ first, close }: { first: string[]; close: () => void }) {
  const [ids, set] = useState(first)
  const customers = useCustomerLoans()
    .map((l) => l.customer)
    .filter((c) => !ids.includes(c.id))
  return (
    <Modal
      open
      wide
      title="Compare customers"
      onOpenChange={close}
    >
      {ids.length < compareLimit && (
        <div className="mb-4 max-w-sm">
          <CustomerSearch
            customers={customers}
            value={null}
            onChange={(customer) => {
              if (customer) set([...ids, customer.id])
            }}
          />
        </div>
      )}
      {!ids.length && (
        <p className="py-6 text-center text-sm text-muted-foreground">
          Choose two to four customers from this branch.
        </p>
      )}
      <div className="c360-compare">
        {ids.map((id) => (
          <Column
            key={id}
            id={id}
            remove={() => set(ids.filter((i) => i !== id))}
          />
        ))}
      </div>
    </Modal>
  )
}
