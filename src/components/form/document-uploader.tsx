import { cn } from '@/lib/utils'
import { useId } from 'react'
import { FileUp } from 'lucide-react'

type Props = {
  label: string
  onSelect: (file: File | null) => void
  accept?: string
  capture?: 'environment' | 'user'
}

export function DocumentUploader({ label, onSelect, accept, capture }: Props) {
  const id = useId()
  return (
    <label
      htmlFor={id}
      className={cn(
        'flex min-w-0 flex-wrap items-center gap-2 rounded-xl border border-dashed',
        'border-border bg-background p-4 text-sm',
      )}
    >
      <FileUp
        className="text-brand-ink"
        size={18}
      />
      {label}
      <input
        id={id}
        type="file"
        accept={accept}
        capture={capture}
        className={cn(
          'w-full min-w-0 text-xs text-muted-foreground file:mr-3 file:cursor-pointer',
          'file:rounded-md file:border file:border-border',
          'file:bg-card file:px-3 file:py-2 file:text-foreground',
        )}
        onChange={(event) => onSelect(event.target.files?.[0] ?? null)}
      />
    </label>
  )
}
