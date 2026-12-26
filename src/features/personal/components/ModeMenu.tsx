import { Menu } from '@base-ui/react/menu'
import { Check, ChevronDown, GraduationCap, LayoutGrid, Zap } from 'lucide-react'
import { useTheme } from '@/theme/use-theme'
import { choices } from '@/theme/workspace'
import './mode-menu.css'

const modes = {
  Beginner: { icon: GraduationCap, note: 'Shows a guide on each page' },
  Standard: { icon: LayoutGrid, note: 'The usual screens' },
  Expert: { icon: Zap, note: 'Fits more and adds quick entry' },
}

export function ModeMenu() {
  const mode = useTheme((s) => s.options.experience)
  const configure = useTheme((s) => s.configure)
  const Icon = modes[mode].icon
  return (
    <Menu.Root>
      <Menu.Trigger
        className="mode-trigger"
        aria-label={'Working mode, ' + mode}
        title="Working mode"
      >
        <Icon size={17} />
        <span>{mode}</span>
        <ChevronDown size={14} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          className="z-40"
          sideOffset={10}
          align="end"
          collisionPadding={12}
        >
          <Menu.Popup className="shell-menu mode-menu">
            <p>Working mode</p>
            <Menu.RadioGroup
              value={mode}
              onValueChange={(experience: typeof mode) => configure({ experience })}
            >
              {choices.experience.map((name) => {
                const { icon: ItemIcon, note } = modes[name]
                return (
                  <Menu.RadioItem
                    key={name}
                    value={name}
                    closeOnClick
                  >
                    <ItemIcon size={17} />
                    <span>
                      {name}
                      <small>{note}</small>
                    </span>
                    <Menu.RadioItemIndicator className="ml-auto text-brand-ink">
                      <Check size={16} />
                    </Menu.RadioItemIndicator>
                  </Menu.RadioItem>
                )
              })}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
