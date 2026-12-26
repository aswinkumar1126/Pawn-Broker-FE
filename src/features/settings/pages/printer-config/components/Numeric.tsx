import { useRef, useState } from 'react'
import { Input } from '@/components/ui/input'
import type { Editor } from '../hooks/use-editor'
import { fit, resize } from '../content/templates'
import type { Layout } from '../types'

type Property = 'rowHeight' | 'width' | 'height' | 'size' | 'gap' | 'x' | 'y' | 'w' | 'h'
type Props = {
  editor: Editor
  field: Property
  label: string
  value: number
  min?: number
  max?: number
  scale?: boolean
  disabled?: boolean
  yShift?: number
}

export function Numeric({
  editor,
  field,
  label,
  value,
  min = 0,
  max = 420,
  scale = false,
  disabled,
  yShift = 0,
}: Props) {
  const [draft, setDraft] = useState<string>()
  const session = useRef(Symbol())
  const outOfRange =
    draft !== undefined && draft !== '' && (Number(draft) < min || Number(draft) > max)
  const display = (n: number) => Number(n.toFixed(2))

  function update(base: Layout, next: number) {
    if (field === 'width' || field === 'height') {
      if (next === base[field]) return base
      return resize(
        base,
        field === 'width' ? next : base.width,
        field === 'height' ? next : base.height,
        scale,
      )
    }
    const item = base.layers.find((layer) => layer.id === editor.current?.id)
    if (field === 'y' && item?.after) next += yShift
    if (!item || item.locked || next === (item[field] ?? 0)) return base

    // Linked Y is measured from the visible predecessor. Editing it changes only the gap.
    const changes =
      field === 'y' && item.after
        ? { gap: Math.max(0, next - (item.y - (item.gap ?? 0))) }
        : { [field]: next }
    return {
      ...base,
      layers: base.layers.map((layer) =>
        layer === item ? fit({ ...layer, ...changes }, base) : layer,
      ),
    }
  }
  return (
    <label>
      {label}
      <Input
        type="number"
        step="0.1"
        min={min}
        max={max}
        disabled={disabled}
        value={draft ?? display(value)}
        aria-invalid={outOfRange}
        onChange={(event) => {
          const { value: raw, valueAsNumber } = event.currentTarget
          setDraft(raw)
          if (!Number.isFinite(valueAsNumber)) return
          const next = Math.max(min, Math.min(max, valueAsNumber))
          editor.editNumber(session.current, (base) => update(base, next))
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.stopPropagation()
            event.preventDefault()
            editor.cancelNumber(session.current)
            event.currentTarget.blur()
          }
          if (event.key === 'Enter') {
            event.preventDefault()
            event.currentTarget.blur()
          }
        }}
        onBlur={() => {
          session.current = Symbol()
          setDraft(undefined)
        }}
      />
      {outOfRange && (
        <span className="text-xs text-destructive">
          {display(min)}–{display(max)}
        </span>
      )}
    </label>
  )
}
