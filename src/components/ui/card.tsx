import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function Card({ className, ...props }: ComponentProps<'section'>) {
  return (
    <section
      className={cn(
        'ui-panel rounded-2xl border border-border bg-card min-w-0 p-[var(--card-padding)] shadow-(--panel-shadow)',
        className,
      )}
      {...props}
    />
  )
}

export function CardHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="mb-[var(--card-padding)] flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-base">{title}</h2>
      {action}
    </div>
  )
}
