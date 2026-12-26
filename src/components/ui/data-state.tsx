import { Inbox, TriangleAlert } from 'lucide-react'
import { Button } from './button'
import { cn } from '@/lib/utils'

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn('h-4 rounded-md bg-muted motion-safe:animate-pulse', className)}
    />
  )
}

type Props = {
  state: 'loading' | 'empty' | 'error'
  message?: string
  retry?: () => void
}

export function DataState({ state, message, retry }: Props) {
  if (state === 'loading')
    return (
      <div
        role="status"
        className="grid gap-3 p-5"
      >
        <span className="sr-only">{message ?? 'Loading'}</span>
        <Skeleton className="w-1/3" />
        <Skeleton />
        <Skeleton className="w-3/4" />
      </div>
    )
  const failed = state === 'error'
  const Icon = failed ? TriangleAlert : Inbox
  return (
    <div
      role={failed ? 'alert' : 'status'}
      className="grid justify-items-center gap-3 py-7 text-center"
    >
      <Icon className={failed ? 'text-destructive' : 'text-muted-foreground'} />
      <p>{message ?? (failed ? 'Could not load records' : 'No records found')}</p>
      {failed && retry && (
        <Button
          onClick={retry}
          variant="outline"
          size="sm"
        >
          Retry
        </Button>
      )}
    </div>
  )
}
