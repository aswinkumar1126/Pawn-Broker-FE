import { useTheme } from '@/theme/use-theme'
import { choices, type WorkspaceOptions } from '@/theme/workspace'
import { Select } from '@/components/ui/input'
import { Switch } from '@/components/ui/choice'

type ToggleKey = {
  [K in keyof WorkspaceOptions]: WorkspaceOptions[K] extends boolean ? K : never
}[keyof WorkspaceOptions]

export function Choice({ name, label }: { name: keyof typeof choices; label: string }) {
  const { options, configure } = useTheme()
  return (
    <label className="setting-line">
      <span>{label}</span>
      <Select
        aria-label={label}
        value={options[name]}
        onChange={(e) => configure({ [name]: e.target.value })}
      >
        {choices[name].map((value) => (
          <option key={value}>{value}</option>
        ))}
      </Select>
    </label>
  )
}
export function Toggle({ name, label }: { name: ToggleKey; label: string }) {
  const { options, configure } = useTheme()
  return (
    <div className="setting-toggle">
      <Switch
        label={label}
        checked={options[name]}
        onCheckedChange={(value) => configure({ [name]: value })}
      />
    </div>
  )
}

export function Slider({
  name,
  label,
  min,
  max,
  step,
}: {
  name: 'sidebarWidth' | 'customWidth'
  label: string
  min: number
  max: number
  step: number
}) {
  const { options, configure } = useTheme()
  return (
    <label className="setting-slider">
      <span>
        {label}
        <b>{options[name]} px</b>
      </span>
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={options[name]}
        onChange={(e) => configure({ [name]: e.target.valueAsNumber })}
      />
    </label>
  )
}
export function Tint({
  name,
  label,
}: {
  name: 'headerColor' | 'selectionColor' | 'negativeColor'
  label: string
}) {
  const { options, configure, dark, colors } = useTheme()
  const fallback =
    name === 'negativeColor' ? (dark ? '#ff91a1' : '#bb273d') : colors.primary
  const color = options[name] ?? fallback
  return (
    <div className="setting-line">
      <span>{label}</span>
      <div className="setting-tint">
        {name !== 'headerColor' && options[name] && (
          <button
            onClick={() => configure({ [name]: null })}
            className="text-xs text-brand-ink"
          >
            Auto
          </button>
        )}
        <label>
          <input
            type="color"
            aria-label={label}
            value={color}
            onChange={(e) => configure({ [name]: e.target.value })}
          />
          {color.toUpperCase()}
        </label>
      </div>
    </div>
  )
}
