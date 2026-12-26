import { cn } from '@/lib/utils'
import type { ComponentProps } from 'react'
import { Switch as Primitive } from '@base-ui/react/switch'

export function Switch({ label, ...props }: Primitive.Root.Props & { label: string }) {
  return (
    <label className="inline-flex items-center gap-2 text-sm">
      <Primitive.Root
        {...props}
        className="flex w-10 rounded-full bg-muted-foreground p-0.5 data-checked:bg-primary"
      >
        <Primitive.Thumb
          className={cn(
            'size-5 rounded-full bg-white transition-transform',
            'data-checked:translate-x-4 data-checked:bg-primary-foreground',
          )}
        />
      </Primitive.Root>
      {label}
    </label>
  )
}

export function Checkbox({
  label,
  ...props
}: ComponentProps<'input'> & { label: string }) {
  return (
    <label className="inline-flex items-center gap-2 text-sm">
      <input
        {...props}
        type="checkbox"
        className="size-4 accent-primary"
      />
      {label}
    </label>
  )
}
