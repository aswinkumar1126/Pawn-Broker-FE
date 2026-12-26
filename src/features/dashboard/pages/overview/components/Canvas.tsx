import { useRef, useState, type ReactNode, type CSSProperties } from 'react'
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable,
  closestCenter,
} from '@dnd-kit/core'
import { GripVertical, MoveDiagonal2, ArrowLeft, ArrowRight } from 'lucide-react'
import type { Builder } from '../hooks/use-widgets'
import type { Widget, Size } from '../types'
import { move, resize, sizeOf, nearestSpan } from '../content/layout'
import { spans } from '../constants/options'

function Tile({
  name,
  children,
  b,
  editing,
  shift,
}: {
  name: Widget
  children: ReactNode
  b: Builder
  editing: boolean
  shift: (name: Widget, target: Widget) => void
}) {
  const { attributes, listeners, setNodeRef, isDragging, transform } = useDraggable({
    id: name,
    disabled: !editing,
  })
  const drop = useDroppable({ id: name, disabled: !editing })
  const start = useRef<
    { x: number; y: number; width: number; height: number } | undefined
  >(undefined)
  const [preview, setPreview] = useState<Size>()
  const size = preview ?? sizeOf(b.layout, name)
  const index = b.items.indexOf(name)
  function change(next: Size) {
    b.replace(resize(b.layout, name, next))
  }
  const style = {
    '--span': size.span,
    '--tile-height': size.height ? size.height + 'px' : undefined,
    transform: transform
      ? 'translate3d(' + transform.x + 'px,' + transform.y + 'px,0)'
      : undefined,
  } as CSSProperties
  return (
    <section
      className="db-tile"
      data-widget={name}
      data-fixed={!!size.height}
      style={style}
      ref={(node) => {
        setNodeRef(node)
        drop.setNodeRef(node)
      }}
      data-dragging={isDragging}
      data-over={drop.isOver && !isDragging}
    >
      {editing && (
        <div className="db-edit">
          <button
            className="db-handle"
            {...attributes}
            {...listeners}
            aria-label={'Drag ' + name}
          >
            <GripVertical size={15} />
            {name}
          </button>
          <button
            disabled={!index}
            aria-label={'Move ' + name + ' earlier'}
            onClick={() => shift(name, b.items[index - 1])}
          >
            <ArrowLeft size={14} />
          </button>
          <button
            disabled={index === b.items.length - 1}
            aria-label={'Move ' + name + ' later'}
            onClick={() => shift(name, b.items[index + 1])}
          >
            <ArrowRight size={14} />
          </button>
          <select
            aria-label={name + ' width'}
            value={size.span}
            onChange={(e) => change({ ...size, span: Number(e.target.value) })}
          >
            {spans.map((n) => (
              <option
                key={n}
                value={n}
              >
                {Math.round((n / 12) * 100)}%
              </option>
            ))}
          </select>
          <select
            aria-label={name + ' height'}
            value={size.height}
            onChange={(e) => change({ ...size, height: Number(e.target.value) })}
          >
            {[...new Set([0, 240, 340, 440, 540, size.height])].map((n) => (
              <option
                value={n}
                key={n}
              >
                {n ? n + ' px' : 'Auto'}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="db-content">{children}</div>
      {editing && (
        <button
          className="db-resize"
          aria-label={'Resize ' + name}
          title="Drag to resize or use arrow keys"
          onKeyDown={(e) => {
            if (!e.key.startsWith('Arrow')) return
            e.preventDefault()
            const offset = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
            const h = e.key === 'ArrowUp' ? -20 : e.key === 'ArrowDown' ? 20 : 0
            change({
              span:
                spans[spans.indexOf(size.span as (typeof spans)[number]) + offset] ??
                size.span,
              height: h
                ? Math.max(
                    0,
                    Math.min(
                      620,
                      (size.height || e.currentTarget.parentElement!.offsetHeight - 50) +
                        h,
                    ),
                  )
                : size.height,
            })
          }}
          onPointerDown={(e) => {
            const tile = e.currentTarget.parentElement!
            e.currentTarget.setPointerCapture(e.pointerId)
            start.current = {
              x: e.clientX,
              y: e.clientY,
              width: tile.parentElement!.clientWidth,
              height: tile.querySelector('.db-content')!.clientHeight,
            }
          }}
          onPointerMove={(e) => {
            const p = start.current
            if (!p) return
            const initial = sizeOf(b.layout, name)
            const dy = e.clientY - p.y
            setPreview({
              span: nearestSpan(initial.span + (12 * (e.clientX - p.x)) / p.width),
              height:
                Math.abs(dy) < 5
                  ? initial.height
                  : Math.max(0, Math.min(620, Math.round((p.height + dy) / 10) * 10)),
            })
          }}
          onPointerUp={() => {
            if (preview) change(preview)
            start.current = undefined
            setPreview(undefined)
          }}
          onPointerCancel={() => {
            start.current = undefined
            setPreview(undefined)
          }}
        >
          <MoveDiagonal2 size={15} />
        </button>
      )}
    </section>
  )
}
export function Canvas({
  builder: b,
  editing,
  content,
}: {
  builder: Builder
  editing: boolean
  content: Record<Widget, ReactNode>
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor),
  )
  function shift(from: Widget, to: Widget) {
    const items = b.layout.items
    if (from !== to)
      b.patch({ items: move(items, items.indexOf(from), items.indexOf(to)) })
  }
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={({ active, over }) => {
        if (over) shift(active.id as Widget, over.id as Widget)
      }}
    >
      <div
        className="db-canvas"
        data-editing={editing}
      >
        {b.items.map((name) => (
          <Tile
            key={name}
            name={name}
            b={b}
            editing={editing}
            shift={shift}
          >
            {content[name]}
          </Tile>
        ))}
      </div>
    </DndContext>
  )
}
