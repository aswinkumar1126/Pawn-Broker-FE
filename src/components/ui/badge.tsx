import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const tones = {
  brand: 'bg-accent text-accent-foreground',
  neutral: 'bg-muted text-muted-foreground',
  success: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
  warning: 'bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-200',
  danger: 'bg-destructive/10 text-destructive',
}
export function Badge({
  tone = 'brand',
  children,
  className,
  ...props
}: ComponentProps<'span'> & { tone?: keyof typeof tones }) {
  return (
    <span
      {...props}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
