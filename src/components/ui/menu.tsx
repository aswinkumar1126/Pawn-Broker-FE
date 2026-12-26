import { Menu as Base } from '@base-ui/react/menu'
import type { ReactElement, ReactNode } from 'react'
import { cn } from '@/lib/utils'

type Action = {
  label: string
  icon?: ReactNode
  disabled?: boolean
  onSelect: () => void
}
type Props = {
  trigger: ReactElement
  items: Action[]
  header?: ReactNode
  align?: 'start' | 'center' | 'end'
}

export function Menu({ trigger, items, header, align = 'end' }: Props) {
  return (
    <Base.Root>
      <Base.Trigger render={trigger} />
      <Base.Portal>
        <Base.Positioner
          align={align}
          sideOffset={10}
          collisionPadding={12}
          className="z-60"
        >
          <Base.Popup
            className={cn(
              'min-w-[220px] max-w-[calc(100vw-24px)] max-h-(--available-height) overflow-y-auto rounded-xl border border-border bg-card p-1.5 text-foreground shadow-xl outline-none',
              'motion-safe:transition-opacity data-starting-style:opacity-0 data-ending-style:opacity-0',
            )}
          >
            {header}
            {items.map((item) => (
              <Base.Item
                key={item.label}
                disabled={item.disabled}
                onClick={item.onSelect}
                className={cn(
                  'flex cursor-pointer items-center gap-2.5 rounded-lg p-2.5 text-sm outline-none',
                  'data-highlighted:bg-muted data-disabled:cursor-not-allowed data-disabled:opacity-50',
                )}
              >
                {item.icon}
                {item.label}
              </Base.Item>
            ))}
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}
