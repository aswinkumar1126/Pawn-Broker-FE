import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { cn } from '@/lib/utils'

export function CustomerPhoto({
  name,
  photo,
  className,
}: {
  name: string
  photo?: string
  className?: string
}) {
  const format = useDisplay()
  const shown = format.customer(name)
  const box = cn('c360-photo', className)
  // Privacy mode hides the face together with the name.
  if (photo && shown === name)
    return (
      <img
        className={box}
        src={photo}
        alt={'Photograph of ' + name}
      />
    )
  return (
    <span
      aria-hidden
      className={box}
    >
      {shown
        .split(' ')
        .map((part) => part[0])
        .slice(0, 2)
        .join('')}
    </span>
  )
}
