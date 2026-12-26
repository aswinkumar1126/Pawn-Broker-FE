import type { ReactNode } from 'react'
import { Camera, CalendarDays, Mail, MapPin, Phone, Star } from 'lucide-react'
import { toast } from 'sonner'
import type { Loan } from '@/app/demo'
import { KycStatusBadge } from '@/components/business/finance'
import { MobileStatusBadge } from '@/components/business/mobile-status'
import {
  useDisplay,
  useDisplaySettings,
} from '@/features/settings/pages/appearance/hooks/use-display'
import { HelpTip } from '@/features/guidance/components/HelpTip'
import { imageTypes, thumbnail } from '../api/files'
import { useCustomers } from '../hooks/use-customers'
import type { Profile } from '../types'
import { CustomerPhoto } from './CustomerPhoto'

export function ProfileHeader({
  loan,
  profile,
  actions,
}: {
  loan: Loan
  profile: Profile
  actions: ReactNode
}) {
  const format = useDisplay()
  const privacy = useDisplaySettings((s) => s.settings.privacy)
  const { change, star, stars } = useCustomers()
  const { customer, record, since, visited } = profile
  const favourite = stars.includes(customer.id)
  async function choose(file?: File) {
    if (!file) return
    if (!imageTypes.includes(file.type)) {
      toast.error('Choose a JPG, PNG or WebP photograph.')
      return
    }
    try {
      const face = await thumbnail(file)
      change(loan, (r) => ({ photos: { ...r.photos, face } }), {
        title: 'Customer photograph changed',
      })
    } catch {
      toast.error('Could not read this photograph.')
    }
  }
  const facts = [
    { icon: Phone, label: 'Phone', value: format.phone(customer.phone) },
    { icon: Mail, label: 'Email', value: privacy ? '••••••' : record.details.email },
    {
      icon: MapPin,
      label: 'Address',
      value: privacy ? '••••••' : record.details.address,
    },
    {
      icon: CalendarDays,
      label: 'Visits',
      value: 'Since ' + format.day(since) + ' · Last visit ' + format.day(visited),
    },
  ]
  return (
    <section className="ui-panel c360-head">
      <label
        className="c360-face"
        title="Change photograph"
      >
        <CustomerPhoto
          name={customer.label}
          photo={record.photos.face}
        />
        <span>
          <Camera size={13} />
        </span>
        <input
          type="file"
          className="sr-only"
          aria-label="Change customer photograph"
          accept={imageTypes.join(',')}
          onChange={(e) => {
            void choose(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </label>
      <div className="c360-who">
        <div className="c360-name">
          <h1>{format.customer(customer.label)}</h1>
          <button
            aria-pressed={favourite}
            aria-label={favourite ? 'Remove from favourites' : 'Add to favourites'}
            title={favourite ? 'Remove from favourites' : 'Add to favourites'}
            onClick={() => star(customer.id)}
          >
            <Star
              size={17}
              fill={favourite ? 'currentColor' : 'none'}
            />
          </button>
          <span className="c360-id">{customer.id}</span>
        </div>
        <div className="c360-badges">
          <KycStatusBadge status={customer.kyc} />
          <HelpTip topic="kyc" />
          <MobileStatusBadge status={customer.mobileStatus} />
        </div>
        <dl className="c360-facts">
          {facts.map(({ icon: Icon, label, value }) => (
            <div key={label}>
              <dt>
                <Icon
                  size={14}
                  aria-hidden
                />
                <span className="sr-only">{label}</span>
              </dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="c360-head-actions">{actions}</div>
    </section>
  )
}
