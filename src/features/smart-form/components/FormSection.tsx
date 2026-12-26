import type { ReactNode } from 'react'
import { ChevronDown, type LucideIcon } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { editable } from '../content/engine'
import type { FieldRule, Mode } from '../types'

type Props<T, K extends string> = {
  section: string
  icon: LucideIcon
  fields: Record<K, FieldRule<T>>
  controls: Record<K, ReactNode>
  order: K[]
  values: T
  role: string
  mode: Mode
  collapsed: boolean
  toggle: () => void
  children?: ReactNode
}
export function FormSection<T, K extends string>({
  section,
  icon: Icon,
  fields,
  controls,
  order,
  values,
  role,
  mode,
  collapsed,
  toggle,
  children,
}: Props<T, K>) {
  return (
    <Card>
      <button
        type="button"
        className="entry-section"
        aria-expanded={!collapsed}
        onClick={toggle}
      >
        <span>
          <Icon size={16} />
        </span>
        {section}
        <ChevronDown
          className={collapsed ? '-rotate-90' : ''}
          size={16}
        />
      </button>
      <div hidden={collapsed}>
        <div className="entry-fields">
          {order.map((key) => {
            const rule = fields[key]
            if (rule.section !== section || (rule.visible && !rule.visible(values)))
              return null
            return (
              <fieldset
                key={key}
                className={rule.wide ? 'col-span-full min-w-0' : 'min-w-0'}
                disabled={!editable(rule, mode, role)}
              >
                {controls[key]}
              </fieldset>
            )
          })}
        </div>
        {children}
      </div>
    </Card>
  )
}
