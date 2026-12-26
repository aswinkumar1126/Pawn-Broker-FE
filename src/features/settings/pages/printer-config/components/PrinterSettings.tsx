import { useState } from 'react'
import { Cable, Printer } from 'lucide-react'
import { Drawer } from '@/components/ui/overlay'
import { Button } from '@/components/ui/button'
import { Select, Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/choice'
import { printers } from '../api/printing'
import type { Profile, Kind } from '../types'

export function PrinterSettings({
  kind,
  profile,
  apply,
  close,
}: {
  kind: Kind
  profile: Profile
  apply: (profile: Profile) => void
  close: () => void
}) {
  const [names, setNames] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [printer, setPrinter] = useState(profile.printer)
  const [active, setActive] = useState(profile.active)
  const [copies, setCopies] = useState(String(profile.copies))
  async function scan() {
    setError('')
    setLoading(true)
    try {
      setNames(await printers())
    } catch (reason) {
      setNames([])
      setError(
        reason instanceof Error
          ? reason.message
          : 'Check that the printer is installed in Windows.',
      )
    } finally {
      setLoading(false)
    }
  }
  return (
    <Drawer
      open
      onOpenChange={(value) => {
        if (!value) close()
      }}
      title="Printer settings"
      description={kind + ' · This workstation'}
    >
      <form
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault()
          apply({
            ...profile,
            printer,
            active,
            copies: printer ? Number(copies) : profile.copies,
          })
          close()
        }}
      >
        <Switch
          label="Enable printing"
          checked={active}
          onCheckedChange={setActive}
        />
        <label>
          Destination
          <Select
            className="mt-2"
            value={printer}
            onChange={(e) => setPrinter(e.target.value)}
          >
            <option value="">Use the Printing menu choice</option>
            {[...new Set([...names, profile.printer, printer].filter(Boolean))].map(
              (name) => (
                <option key={name}>{name}</option>
              ),
            )}
          </Select>
        </label>
        <label>
          Direct print copies
          <Input
            className="mt-2"
            type="number"
            required
            min={1}
            max={100}
            disabled={!printer}
            value={copies}
            onChange={(e) => setCopies(e.target.value)}
          />
        </label>
        <div className="rounded-xl border border-border bg-muted/50 p-4">
          <h3 className="flex items-center gap-2">
            <Printer size={16} />
            Printers on this computer
          </h3>
          <p className="my-3 text-sm text-muted-foreground">
            Choose a printer to send this document straight to it, without the print
            window. Install the printer in Windows first.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            loading={loading}
            onClick={scan}
          >
            <Cable size={16} />
            {names.length ? 'Refresh printers' : 'Find printers'}
          </Button>
          {names.length > 0 && (
            <p className="mt-3 text-brand-ink">
              {names.length} available · Choose a destination above.
            </p>
          )}
          {error && (
            <p
              role="alert"
              className="mt-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}
        </div>
        <Button
          type="submit"
          disabled={loading}
        >
          Apply to design
        </Button>
        <p className="text-xs text-muted-foreground">
          Use Save settings in the editor to make this configuration available from loan
          records.
        </p>
      </form>
    </Drawer>
  )
}
