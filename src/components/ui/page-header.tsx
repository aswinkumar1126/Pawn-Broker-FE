import type { ReactNode } from 'react'
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string
  description: string
  actions?: ReactNode
}) {
  return (
    <div className="mb-[var(--section-gap)] flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-md tracking-tight sm:text-lg">{title}</h1>
        <p className="page-header-note mt-1 text-xs text-muted-foreground">
          {description}
        </p>
      </div>
      {actions}
    </div>
  )
}
