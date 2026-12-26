import { Download, FileUp, FileWarning, FileText } from 'lucide-react'
import type { Loan } from '@/app/demo'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/ui/status-badge'
import { useClock } from '@/features/approvals/pages/desk/hooks/use-reminders'
import {
  useDisplay,
  useDisplaySettings,
} from '@/features/settings/pages/appearance/hooks/use-display'
import { useActivity } from '@/app/activity'
import { saveFile } from '../api/files'
import { sample } from '../constants/options'
import { missingDocuments } from '../content/alerts'
import { daysUntil, noon } from '../content/dates'
import { useCustomers } from '../hooks/use-customers'
import type { Profile } from '../types'

export function Documents({
  loan,
  profile,
  upload,
}: {
  loan: Loan
  profile: Profile
  upload: () => void
}) {
  const format = useDisplay()
  const privacy = useDisplaySettings((s) => s.settings.privacy)
  const now = useClock((s) => s.now)
  const files = useCustomers((s) => s.files)
  const attached = useActivity((s) => s.events).filter(
    (e) => e.file && e.reference === loan.reference,
  )
  const missing = missingDocuments(profile)
  return (
    <>
      <div className="c360-panel-head">
        <h2>Documents</h2>
        <Button
          size="sm"
          onClick={upload}
        >
          <FileUp size={15} />
          Upload document
        </Button>
      </div>
      <ul className="ui-panel c360-list">
        {missing.map((type) => (
          <li key={type}>
            <FileWarning size={18} />
            <span>
              <strong>{type}</strong>
              <small>Not received yet</small>
            </span>
            <StatusBadge
              mode="warning"
              label="Missing"
            />
          </li>
        ))}
        {profile.record.documents.map((item) => {
          const days = item.expires ? daysUntil(noon(item.expires), now) : undefined
          const late = days !== undefined && days < 0
          const soon = days !== undefined && days <= sample.documentDays
          const file = files[item.id]
          return (
            <li key={item.id}>
              <FileText size={18} />
              <span>
                <strong>
                  {item.type}
                  {item.number && ' · ' + (privacy ? '••••' : item.number)}
                </strong>
                <small>
                  {privacy ? 'File name hidden' : item.name} · Added {format.day(item.at)}{' '}
                  by {item.by}
                  {item.expires && ' · Valid until ' + format.day(noon(item.expires))}
                </small>
              </span>
              <StatusBadge
                mode={late ? 'error' : soon ? 'warning' : 'success'}
                label={late ? 'Expired' : soon ? 'Expires soon' : 'Received'}
              />
              {file && !privacy && (
                <button
                  aria-label={'Download ' + item.type}
                  title="Download"
                  onClick={() => saveFile(file)}
                >
                  <Download size={16} />
                </button>
              )}
            </li>
          )
        })}
        {attached.map((item) => (
          <li key={item.id}>
            <FileText size={18} />
            <span>
              <strong>Attached to {item.reference}</strong>
              <small>
                {privacy ? 'File name hidden' : item.file?.name} · {format.day(item.date)}{' '}
                by {item.author}
              </small>
            </span>
            {!privacy && (
              <button
                aria-label={'Download file from ' + item.reference}
                title="Download"
                onClick={() => {
                  if (item.file) saveFile(item.file)
                }}
              >
                <Download size={16} />
              </button>
            )}
          </li>
        ))}
      </ul>
      <p className="c360-hint">
        Sample documents have no file. Payment receipts open from Transactions.
      </p>
    </>
  )
}
