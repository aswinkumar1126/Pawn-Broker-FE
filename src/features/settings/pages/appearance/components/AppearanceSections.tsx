import { sections } from '../constants/sections'
import type { Section } from '../types'

export function AppearanceSections({
  section,
  change,
}: {
  section: Section
  change: (value: Section) => void
}) {
  return (
    <div
      role="group"
      aria-label="Appearance categories"
      className="appearance-sections"
    >
      {sections.map(({ name, icon: Icon }) => (
        <button
          key={name}
          aria-pressed={section === name}
          onClick={() => change(name)}
        >
          <Icon size={16} />
          {name}
        </button>
      ))}
    </div>
  )
}
