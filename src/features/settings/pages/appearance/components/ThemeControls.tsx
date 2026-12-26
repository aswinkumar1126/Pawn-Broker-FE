import './personalization.css'
import './display.css'
import { DisplayControls } from './DisplayControls'
import { SavedThemes } from './SavedThemes'
import { TypographyControls } from './TypographyControls'
import { AppearanceSections } from './AppearanceSections'
import { WorkspaceControls } from './WorkspaceControls'
import type { Section } from '../types'
import { useId, useState } from 'react'
import { Check } from 'lucide-react'
import { useTheme } from '@/theme/use-theme'
import { presets } from '@/theme/presets'
import { fields, modes } from '../constants/options'
import { useAppearance } from '../hooks/use-appearance'
import { ColorEditor } from './ColorEditor'

export function ThemeControls({ section: active }: { section?: Section }) {
  const [current, setCurrent] = useState<Section>('Theme')
  const section = active ?? current
  const hint = useId()
  const { mode, colors, update } = useTheme()
  const { selected, changeColor, choosePreset } = useAppearance()
  return (
    <>
      {!active && (
        <AppearanceSections
          section={section}
          change={setCurrent}
        />
      )}
      <section
        key={section}
        className="surface controls"
        aria-label="Theme controls"
      >
        {section === 'Theme' ? (
          <>
            <div>
              <h2>Color mode</h2>
              <div
                className="switcher"
                role="group"
                aria-label="Color mode"
              >
                {modes.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    aria-pressed={mode === id}
                    onClick={() => update({ mode: id })}
                  >
                    <Icon size={16} />
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h2>Theme presets</h2>
              <div className="palette-grid">
                {presets.map((preset) => (
                  <button
                    className="palette"
                    key={preset.name}
                    aria-pressed={selected === preset}
                    onClick={() => choosePreset(preset)}
                  >
                    <span className="swatches">
                      {[preset.sidebar, preset.primary, preset.secondary].map((color) => (
                        <span
                          key={color}
                          style={{ background: color }}
                        />
                      ))}
                    </span>
                    {preset.name}
                    {selected === preset && <Check size={14} />}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2>
                Brand colors <small>{selected?.name ?? 'Custom'}</small>
              </h2>
              <p id={hint}>Pick a color or enter a six-digit hex code.</p>
              {fields.map((field) => (
                <ColorEditor
                  hint={hint}
                  key={field.key}
                  field={field}
                  value={colors[field.key]}
                  onChange={(color) => changeColor(field.key, color)}
                />
              ))}
            </div>
            <TypographyControls />
          </>
        ) : section === 'My themes' ? (
          <SavedThemes />
        ) : section === 'Privacy' || section === 'Regional' ? (
          <DisplayControls privacy={section === 'Privacy'} />
        ) : (
          <WorkspaceControls section={section} />
        )}
      </section>
    </>
  )
}
