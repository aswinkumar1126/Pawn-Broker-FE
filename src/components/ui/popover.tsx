import { Popover as Base } from '@base-ui/react/popover'
import { X } from 'lucide-react'
import type { ReactElement, ReactNode } from 'react'
import { cn } from '@/lib/utils'

type Props = {
  trigger: ReactElement
  title: string
  children: ReactNode
  align?: 'start' | 'center' | 'end'
  side?: 'top' | 'bottom' | 'left' | 'right'
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

function AnchoredCard({
  trigger,
  title,
  children,
  align = 'center',
  side = 'bottom',
  open,
  onOpenChange,
  hover,
}: Props & { hover: boolean }) {
  return (
    <Base.Root
      open={open}
      onOpenChange={onOpenChange}
    >
      <Base.Trigger
        render={trigger}
        openOnHover={hover}
        delay={200}
        closeDelay={180}
      />
      <Base.Portal>
        <Base.Positioner
          align={align}
          side={side}
          sideOffset={9}
          collisionPadding={12}
          className="z-60"
        >
          <Base.Popup
            initialFocus={hover ? false : undefined}
            className={cn(
              'w-80 max-w-[calc(100vw-24px)] max-h-(--available-height) overflow-y-auto rounded-2xl border border-border bg-card p-4 text-foreground shadow-xl outline-none',
              'motion-safe:transition-opacity data-starting-style:opacity-0 data-ending-style:opacity-0',
            )}
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <Base.Title className="text-sm font-semibold">{title}</Base.Title>
              <Base.Close
                aria-label="Close"
                className="rounded-md p-1 text-muted-foreground hover:bg-muted"
              >
                <X size={16} />
              </Base.Close>
            </div>
            {children}
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}

export function Popover(props: Props) {
  return (
    <AnchoredCard
      {...props}
      hover={false}
    />
  )
}

export function HoverCard(props: Props) {
  return (
    <AnchoredCard
      {...props}
      hover
    />
  )
}
