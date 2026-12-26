import { StatusBadge } from '@/components/ui/status-badge'
import { MobileStatusBadge } from '@/components/business/mobile-status'
import { AuditTimeline } from '@/components/ui/audit-timeline'
import { useState } from 'react'
import { toast } from 'sonner'
import { Card, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch, Checkbox } from '@/components/ui/choice'
import { DataState } from '@/components/ui/data-state'
import { LoanStatusBadge, KycStatusBadge } from '@/components/business/finance'
import { DateRangePicker, PhoneInput } from '@/components/form/fields'
import { DocumentUploader } from '@/components/form/document-uploader'

export function ControlExamples() {
  const [state, setState] = useState<'loading' | 'empty' | 'error'>('empty')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [details, setDetails] = useState(true)
  const [busy, setBusy] = useState(false)
  function notify() {
    toast.success('Example completed')
  }
  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <div className="grid gap-5">
        <Card>
          <CardHeader title="Actions" />
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={notify}
              loading={busy}
            >
              Primary
            </Button>
            <Button
              variant="secondary"
              onClick={notify}
            >
              Secondary
            </Button>
            <Button
              variant="outline"
              onClick={notify}
            >
              Outline
            </Button>
            <Button disabled>Disabled</Button>
          </div>
          <div className="mt-5 flex flex-wrap gap-5">
            <Switch
              label="Loading button"
              checked={busy}
              onCheckedChange={setBusy}
            />
            <Checkbox
              label="Show activity"
              checked={details}
              onChange={(event) => setDetails(event.target.checked)}
            />
          </div>
        </Card>
        <Card>
          <CardHeader title="Status and verification" />
          <div className="mb-3 flex flex-wrap gap-2">
            <MobileStatusBadge status="Verified" />
            <MobileStatusBadge status="Pending" />
            <MobileStatusBadge status="Failed" />
            <MobileStatusBadge status="Unverified" />
          </div>
          <div className="mb-3 flex flex-wrap gap-2">
            <StatusBadge
              mode="info"
              label="In review"
            />
            <StatusBadge
              mode="warning"
              label="Needs attention"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {(['Active', 'Pending', 'Overdue', 'Closed'] as const).map((status) => (
              <LoanStatusBadge
                key={status}
                status={status}
              />
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {(['Verified', 'Pending', 'Rejected'] as const).map((status) => (
              <KycStatusBadge
                key={status}
                status={status}
              />
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader title="Feedback" />
          <div className="flex flex-wrap gap-2">
            {(['empty', 'loading', 'error'] as const).map((option) => (
              <Button
                key={option[0].toUpperCase() + option.slice(1)}
                variant={state === option ? 'primary' : 'outline'}
                size="sm"
                aria-pressed={state === option}

                onClick={() => setState(option)}
              >
                {option[0].toUpperCase() + option.slice(1)}
              </Button>
            ))}
          </div>
          <DataState
            state={state}
            retry={() => setState('empty')}
          />
        </Card>
      </div>
      <Card>
        <CardHeader title="More fields" />
        <div className="grid gap-5">
          <PhoneInput
            label="Phone number"
            placeholder="Sample phone number"
            autoComplete="off"
          />
          <DateRangePicker
            start={{
              label: 'From',
              value: start,
              onValueChange: setStart,
            }}
            end={{ label: 'To', value: end, onValueChange: setEnd }}
          />
          <DocumentUploader
            label="Sample document"
            accept="image/*,application/pdf"
            onSelect={setFile}
          />
          <p className="text-xs text-muted-foreground">
            {file ? Math.ceil(file.size / 1024) + ' KB selected. ' : ''}Local selection
            only. Use a test file.
          </p>
          {details && (
            <AuditTimeline
              entries={[
                { id: '1', label: 'Example created', detail: 'Sample workspace · 10:15' },
                {
                  id: '2',
                  label: 'Review requested',
                  detail: 'Sample workspace · 10:18',
                },
              ]}
            />
          )}
        </div>
      </Card>
    </div>
  )
}
