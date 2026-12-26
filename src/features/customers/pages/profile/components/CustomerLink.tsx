import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { useWorkspace } from '@/app/workspace'
import { customerId } from '@/features/workspace/content/tabs'

export function CustomerLink({
  id,
  children,
  className,
  label,
}: {
  id: string
  children: ReactNode
  className?: string
  label?: string
}) {
  return (
    <Link
      to="/customers"
      hash={customerId(id)}
      hashScrollIntoView={false}
      aria-label={label}
      className={className}
      onClick={(event) => {
        event.stopPropagation()
        useWorkspace.getState().open(null)
      }}
    >
      {children}
    </Link>
  )
}
