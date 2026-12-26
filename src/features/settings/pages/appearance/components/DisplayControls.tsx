import { ShieldCheck, EyeOff } from 'lucide-react'
import { Select } from '@/components/ui/input'
import { Switch } from '@/components/ui/choice'
import { Button } from '@/components/ui/button'
import { formats, displayDefaults } from '../constants/display'
import { useDisplaySettings } from '../hooks/use-display'

function Format({ name, label }: { name: keyof typeof formats; label: string }) {
  const { settings, change } = useDisplaySettings()
  return (
    <label className="setting-line">
      <span>{label}</span>
      <Select
        aria-label={label}
        value={settings[name]}
        onChange={(event) => change({ [name]: event.target.value })}
      >
        {formats[name].map((value) => (
          <option key={value}>{value}</option>
        ))}
      </Select>
    </label>
  )
}
export function DisplayControls({ privacy }: { privacy: boolean }) {
  const { settings, change, persistent } = useDisplaySettings()
  const fields = {
    names: 'Customer names',
    phones: 'Phone numbers',
    amounts: 'Loan amounts',
    weights: 'Gold weights',
  } as const
  const keys = Object.keys(fields) as (keyof typeof fields)[]
  const selected = keys.filter((key) => settings[key])
  return (
    <>
      {!persistent && (
        <p role="alert">Storage unavailable. Changes last for this session.</p>
      )}
      {privacy ? (
        <>
          <div>
            <h2 className="flex items-center gap-2">
              <ShieldCheck size={17} /> Screen privacy
            </h2>
            <p>
              Mask sensitive values during a customer visit or screen share. Press Alt + P
              to toggle.
            </p>
            <div className="setting-toggle">
              <Switch
                label="Privacy mode"
                checked={settings.privacy}
                onCheckedChange={(privacy) => change({ privacy })}
              />
            </div>
          </div>
          <div>
            <h2>What to mask</h2>
            <p>Keep the last four digits of phone numbers visible for identification.</p>
            {keys.map((key) => (
              <div
                className="setting-toggle"
                key={key}
              >
                <Switch
                  label={fields[key]}
                  checked={settings[key]}
                  disabled={selected.length === 1 && settings[key]}
                  onCheckedChange={(value) => change({ [key]: value })}
                />
              </div>
            ))}
            {selected.length === 1 && (
              <p>Keep one field selected. Turn off privacy mode to show all values.</p>
            )}
          </div>
          <div className="display-note">
            <EyeOff size={16} />
            <span>
              Screen masking only. Typed input, notes, document previews, prints and
              exports can still contain original values.
            </span>
          </div>
        </>
      ) : (
        <>
          <div>
            <h2>Date and time</h2>
            <p>Used in the ledger and activity history. Date entry stays DD-MM-YYYY.</p>
            <Format
              name="date"
              label="Date format"
            />
            <Format
              name="clock"
              label="Time format"
            />
            <Format
              name="zone"
              label="Time zone"
            />
          </div>
          <div>
            <h2>Amounts and weights</h2>
            <p>Format Indian rupees and grams without changing calculations.</p>
            <Format
              name="grouping"
              label="Digit grouping"
            />
            <Format
              name="currency"
              label="Currency label"
            />
            <Format
              name="decimals"
              label="Amount decimals"
            />
            <Format
              name="precision"
              label="Weight decimals"
            />
          </div>
          <Button
            variant="outline"
            onClick={() =>
              change({
                ...displayDefaults,
                privacy: settings.privacy,
                names: settings.names,
                phones: settings.phones,
                weights: settings.weights,
                amounts: settings.amounts,
              })
            }
          >
            Reset regional settings
          </Button>
        </>
      )}
    </>
  )
}
