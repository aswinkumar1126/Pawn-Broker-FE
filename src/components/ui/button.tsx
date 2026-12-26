import { Button as BaseButton } from '@base-ui/react/button'
import { LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

const variants = {
  primary: 'bg-primary text-primary-foreground',
  secondary: 'bg-secondary text-secondary-foreground',
  outline: 'border border-border bg-card text-foreground hover:bg-muted',
  ghost: 'text-foreground hover:bg-muted',
  danger: 'bg-destructive text-white dark:text-black',
}
const sizes = {
  sm: 'px-3 py-2 text-xs',
  md: 'px-4 py-2.5 text-sm',
  icon: 'size-9',
}

type ButtonProps = Omit<BaseButton.Props, 'className'> & {
  className?: string
  variant?: keyof typeof variants
  size?: keyof typeof sizes
  loading?: boolean
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      {...props}
      data-variant={variant}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'ui-button inline-flex items-center justify-center gap-2 rounded-lg font-medium',
        'transition-opacity hover:opacity-90 disabled:opacity-50',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        variants[variant],
        sizes[size],
        className,
      )}
    >
      {loading && (
        <LoaderCircle
          aria-hidden
          size={16}
          className="motion-safe:animate-spin"
        />
      )}
      {children}
    </BaseButton>
  )
}
