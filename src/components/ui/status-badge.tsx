import {
  BadgeCheck,
  CircleCheck,
  CircleMinus,
  CircleX,
  Clock3,
  Info,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react'
import { Badge } from './badge'
import './status-badge.css'

const modes = {
  verified: { icon: BadgeCheck, tone: 'success' },
  success: { icon: CircleCheck, tone: 'success' },
  error: { icon: CircleX, tone: 'danger' },
  pending: { icon: Clock3, tone: 'warning' },
  warning: { icon: TriangleAlert, tone: 'warning' },
  info: { icon: Info, tone: 'brand' },
  neutral: { icon: CircleMinus, tone: 'neutral' },
} as const

export type StatusMode = keyof typeof modes
type StatusBadgeProps = {
  mode: StatusMode
  label: string
  icon?: LucideIcon
  shimmer?: boolean
}

export function StatusBadge({
  mode,
  label,
  icon,
  shimmer = mode === 'verified',
}: StatusBadgeProps) {
  const Icon = icon ?? modes[mode].icon
  return (
    <Badge
      tone={modes[mode].tone}
      className="status-badge"
      data-mode={mode}
      data-shimmer={shimmer}
    >
      <Icon
        size={15}
        strokeWidth={2.2}
        aria-hidden="true"
      />
      <span>{label}</span>
    </Badge>
  )
}
