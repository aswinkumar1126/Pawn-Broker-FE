import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export type TimelineEntry = {
  id: string
  icon: LucideIcon
  title: string
  date: string
  detail?: ReactNode
}

export function Timeline({ items }: { items: TimelineEntry[] }) {
  const format = useDisplay()
  return (
    <ol className="mt-4">
      {items.map(({ id, icon: Icon, title, date, detail }, index) => (
        <li
          key={id}
          className="relative flex gap-3 pb-5 last:pb-0"
        >
          {index < items.length - 1 && (
            <span
              aria-hidden
              className="absolute top-7 bottom-0 left-3.5 w-px bg-border"
            />
          )}
          <span
            className={
              index === 0
                ? 'grid size-7 shrink-0 place-items-center rounded-full bg-sidebar text-sidebar-primary'
                : 'grid size-7 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground'
            }
          >
            <Icon
              size={15}
              aria-hidden
            />
          </span>
          <div className="pt-0.5">
            <p className="text-sm font-semibold">{title}</p>
            <time
              dateTime={date}
              className="text-xs text-muted-foreground"
            >
              {format.timestamp(date)}
            </time>
            {detail && <div className="mt-1 text-sm">{detail}</div>}
          </div>
        </li>
      ))}
    </ol>
  )
}
