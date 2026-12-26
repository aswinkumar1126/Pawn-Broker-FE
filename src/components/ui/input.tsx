import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const control = cn(
  'ui-field block min-h-[var(--control-height)] w-full min-w-0 rounded-lg border border-input bg-card',
  'px-3 py-[var(--control-padding)] text-sm text-foreground placeholder:text-muted-foreground',
  'focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20',
  'disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:border-border disabled:opacity-100 aria-invalid:border-destructive',
)

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      {...props}
      className={cn(control, className)}
    />
  )
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      rows={3}
      {...props}
      className={cn(control, 'resize-y', className)}
    />
  )
}

export function Select({ className, ...props }: ComponentProps<'select'>) {
  return (
    <select
      {...props}
      className={cn(control, className)}
    />
  )
}
