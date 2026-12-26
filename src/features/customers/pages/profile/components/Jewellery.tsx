import { useState } from 'react'
import { Camera, CircleDot, Gem, Link2, Orbit } from 'lucide-react'
import { toast } from 'sonner'
import type { Loan } from '@/app/demo'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/overlay'
import { HelpTip } from '@/features/guidance/components/HelpTip'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { weightUnit } from '@/lib/weight'
import { imageTypes, thumbnail } from '../api/files'
import { useCustomers } from '../hooks/use-customers'
import type { Profile } from '../types'
import { LoanStateBadge } from './LoanStateBadge'

const icons: Record<string, typeof Gem> = { Chain: Link2, Ring: CircleDot, Bangle: Orbit }
const step = 12
export function Jewellery({ loan, profile }: { loan: Loan; profile: Profile }) {
  const format = useDisplay()
  const change = useCustomers((s) => s.change)
  const [limit, setLimit] = useState(step)
  const [shown, show] = useState<{ photo: string; name: string }>()
  const { photos } = profile.record
  const lines = profile.holdings.flatMap((holding) =>
    holding.pieces.map((piece, i) => ({
      ...piece,
      key: holding.loan.reference + '-' + (i + 1),
      holding,
      held: !holding.closed,
    })),
  )
  async function attach(key: string, name: string, file?: File) {
    if (!file) return
    if (!imageTypes.includes(file.type)) {
      toast.error('Choose a JPG, PNG or WebP photograph.')
      return
    }
    try {
      const photo = await thumbnail(file, 480)
      if (
        change(loan, (r) => ({ photos: { ...r.photos, [key]: photo } }), {
          title: 'Jewellery photograph added',
          after: key + ' · ' + name,
        })
      )
        toast.success('Photograph added.')
    } catch {
      toast.error('Could not read this photograph.')
    }
  }
  return (
    <>
      <p className="c360-hint">
        Net weight <HelpTip topic="weight" /> Purity <HelpTip topic="purity" />
      </p>
      <ul className="c360-pieces">
        {lines.slice(0, limit).map((line) => {
          const Icon = icons[line.item] ?? Gem
          const name = line.quantity + ' ' + line.item
          const photo = photos[line.key]
          return (
            <li
              key={line.key}
              className="ui-panel"
              data-held={line.held}
            >
              {photo ? (
                <button
                  className="c360-piece-photo"
                  onClick={() => show({ photo, name })}
                >
                  <img
                    src={photo}
                    alt={'Photograph of ' + name + ', ' + line.key}
                  />
                </button>
              ) : (
                <span className="c360-piece-photo">
                  <Icon size={26} />
                </span>
              )}
              <div>
                <strong>{name}</strong>
                <p>
                  {line.purity} · {format.weight(line.weight)} {weightUnit}
                </p>
                <small>
                  {line.holding.loan.reference} · {line.holding.loan.packet}
                </small>
                <div className="c360-piece-foot">
                  <LoanStateBadge state={line.holding.state} />
                  <label>
                    <Camera size={13} />
                    {photo ? 'Replace' : 'Add photo'}
                    <input
                      type="file"
                      className="sr-only"
                      aria-label={'Photograph of ' + line.key}
                      accept={imageTypes.join(',')}
                      onChange={(e) => {
                        void attach(line.key, name, e.target.files?.[0])
                        e.target.value = ''
                      }}
                    />
                  </label>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      {lines.length > limit && (
        <Button
          className="mt-4"
          variant="outline"
          size="sm"
          onClick={() => setLimit(lines.length)}
        >
          Show all {lines.length} lines
        </Button>
      )}
      {shown && (
        <Modal
          open
          title={shown.name}
          onOpenChange={() => show(undefined)}
        >
          <img
            className="w-full rounded-xl"
            src={shown.photo}
            alt={shown.name}
          />
        </Modal>
      )}
    </>
  )
}
