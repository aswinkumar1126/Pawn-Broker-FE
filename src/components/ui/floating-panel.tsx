import { createPortal } from 'react-dom'
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { GripVertical, Maximize2, Minus, X } from 'lucide-react'
import { Button } from './button'

type Props = {
  title: string
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
}

const margin = 12
function move(panel: HTMLElement, left: number, top: number) {
  const maxLeft = document.documentElement.clientWidth - panel.offsetWidth - margin
  const maxTop = window.innerHeight - panel.offsetHeight - margin
  panel.style.left = Math.max(margin, Math.min(maxLeft, left)) + 'px'
  panel.style.top = Math.max(margin, Math.min(maxTop, top)) + 'px'
}

export function FloatingPanel({ open, title, onOpenChange, children }: Props) {
  return open ? (
    <PanelContent
      title={title}
      onOpenChange={onOpenChange}
    >
      {children}
    </PanelContent>
  ) : null
}

function PanelContent({ title, onOpenChange, children }: Omit<Props, 'open'>) {
  const id = useId()
  const [collapsed, setCollapsed] = useState(false)
  const panel = useRef<HTMLElement>(null)
  const handle = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ x: number; y: number } | null>(null)
  useLayoutEffect(() => {
    const node = panel.current
    if (!node) return
    const previous = document.activeElement
    handle.current?.focus({ preventScroll: true })
    function fit() {
      if (node) move(node, node.offsetLeft, node.offsetTop)
    }
    const observer = new ResizeObserver(fit)
    observer.observe(node)
    window.addEventListener('resize', fit)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', fit)
      if (node.contains(document.activeElement) && previous instanceof HTMLElement)
        previous.focus({ preventScroll: true })
    }
  }, [])

  return createPortal(
    <section
      ref={panel}
      role="dialog"
      aria-labelledby={id}
      className="fixed right-3 bottom-3 z-30 flex h-fit max-h-[calc(100dvh-24px)] w-96 max-w-[calc(100vw-24px)] flex-col rounded-2xl border border-border bg-card text-foreground shadow-2xl"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !event.defaultPrevented) {
          event.stopPropagation()
          onOpenChange(false)
        }
      }}
    >
      <div className="flex shrink-0 items-center gap-1 p-2">
        <button
          type="button"
          ref={handle}
          aria-label={'Move ' + title}
          title="Drag or use arrow keys to move"
          className="flex min-w-0 flex-1 cursor-grab touch-none items-center gap-2 rounded-lg p-2 text-sm font-semibold select-none active:cursor-grabbing"
          onPointerDown={(event) => {
            const node = panel.current
            if (!node || event.button !== 0 || !event.isPrimary) return
            event.currentTarget.setPointerCapture(event.pointerId)
            drag.current = {
              x: event.clientX - node.offsetLeft,
              y: event.clientY - node.offsetTop,
            }
          }}
          onPointerMove={(event) => {
            if (
              panel.current &&
              drag.current &&
              event.currentTarget.hasPointerCapture(event.pointerId)
            ) {
              move(
                panel.current,
                event.clientX - drag.current.x,
                event.clientY - drag.current.y,
              )
            }
          }}
          onLostPointerCapture={() => {
            drag.current = null
          }}
          onKeyDown={(event) => {
            const node = panel.current
            if (!node || !event.key.startsWith('Arrow')) return
            event.preventDefault()
            const dx = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0
            const dy = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0
            move(node, node.offsetLeft + dx * 20, node.offsetTop + dy * 20)
          }}
        >
          <GripVertical
            size={17}
            className="shrink-0 text-muted-foreground"
          />
          <span
            id={id}
            className="truncate"
          >
            {title}
          </span>
        </button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={collapsed ? 'Restore panel' : 'Minimize panel'}
          aria-expanded={!collapsed}
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <Maximize2 size={16} /> : <Minus size={16} />}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Close panel"
          onClick={() => onOpenChange(false)}
        >
          <X size={17} />
        </Button>
      </div>
      <div
        hidden={collapsed}
        className="overflow-y-auto border-t border-border p-4"
      >
        {children}
      </div>
    </section>,
    document.body,
  )
}
