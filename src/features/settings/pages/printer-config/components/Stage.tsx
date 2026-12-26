import { paginate } from '../content/pagination'
import { hidden } from '../content/visibility'
import { useLayoutEffect, useRef, useState } from 'react'
import {
  Minus,
  Plus,
  Scan,
  Grid2X2,
  Magnet,
  Ruler as RulerIcon,
  ScanLine,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { caption } from '../content/templates'
import { alignment, bounds, moveItems, resizeItem, type Box } from '../content/geometry'
import type { Editor } from '../hooks/use-editor'
import { elements, fieldKeys, type Fields, type Layer, type Layout } from '../types'
import { Artwork } from './Artwork'
import { Ruler } from './Ruler'

type Point = { x: number; y: number }
type Gesture = {
  clicked: string
  start: Point
  items: Layer[]
  resize: boolean
  extend: boolean
}
type View = { draft?: Layout; marquee?: Box; guides?: Partial<Point> }
const transfer = 'application/x-print-element'
const pxPerMm = 96 / 25.4

export function Stage({ editor, fields }: { editor: Editor; fields: Fields }) {
  const { page, select, selected } = editor
  const [zoom, setZoom] = useState<number | null>(() =>
    window.innerWidth < 740 ? null : 100,
  )
  const [grid, setGrid] = useState(false)
  const [snap, setSnap] = useState(true)
  const [guides, setGuides] = useState(true)
  const [rulers, setRulers] = useState(true)
  const [view, setView] = useState<View>({})
  const [over, setOver] = useState(false)
  const [size, setSize] = useState({ w: 480, h: 550 })
  const drag = useRef<Gesture | null>(null)
  const mat = useRef<HTMLDivElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height }),
    )
    observer.observe(mat.current!)
    return () => observer.disconnect()
  }, [])
  useLayoutEffect(() => {
    mat.current?.scrollTo(0, 0)
  }, [page.width, page.height])
  const [sheetIndex, setSheetIndex] = useState(0)
  const sheets = view.draft ? paginate(view.draft) : editor.sheets
  const current = Math.max(0, Math.min(sheetIndex, sheets.length - 1))
  const preview = sheets[current] ?? view.draft ?? page
  const available = Math.max(
    0.1,
    Math.min((size.w - 64) / page.width, (size.h - 64) / page.height),
  )
  const scale = zoom === null ? available : (pxPerMm * zoom) / 100
  const percent = Math.round((100 * scale) / pxPerMm)
  const width = page.width * scale,
    height = page.height * scale
  const chosen = preview.layers.filter(
    (item) => !hidden(item) && selected.some((s) => s.id === item.id),
  )
  const group = chosen.length ? bounds(chosen) : undefined
  const position = (box: Box) => ({
    left: box.x * scale,
    top: box.y * scale,
    width: box.w * scale,
    height: box.h * scale,
  })
  function point(event: React.PointerEvent | React.DragEvent) {
    const rect = sheet.current!.getBoundingClientRect()

    return {
      x: (event.clientX - rect.left) / scale,
      y: (event.clientY - rect.top) / scale,
    }
  }
  function begin(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary) return
    const target = event.target as HTMLElement
    const id = target.closest<HTMLElement>('[data-layer]')?.dataset.layer
    const extend = event.shiftKey || event.ctrlKey || event.metaKey
    const item = page.layers.find((l) => l.id === id)
    if (item && extend) {
      select(item.id, true)
      return
    }
    const items = item ? (selected.includes(item) ? editor.movable : [item]) : []
    if (item && !selected.includes(item)) select(item.id)
    if (!item && !extend) select('')
    drag.current = {
      clicked: id ?? '',
      start: point(event),
      items,
      resize: target.hasAttribute('data-resize'),
      extend,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  function update(event: React.PointerEvent<HTMLDivElement>) {
    const action = drag.current
    if (!action || !event.currentTarget.hasPointerCapture(event.pointerId)) return
    const { start, items, resize } = action
    const pos = point(event)
    const dx = pos.x - start.x,
      dy = pos.y - start.y
    if (!view.draft && !view.marquee && Math.hypot(dx, dy) * scale < 2) return
    if (!items.length) {
      const x = Math.max(0, Math.min(page.width, pos.x)),
        y = Math.max(0, Math.min(page.height, pos.y))
      setView({
        marquee: {
          x: Math.min(x, start.x),
          y: Math.min(y, start.y),
          w: Math.abs(x - start.x),
          h: Math.abs(y - start.y),
        },
      })
      return
    }
    const step = snap && !event.altKey ? 1 : 10
    const round = (v: number) => Math.round(v * step) / step
    if (resize) {
      const item = items[0]
      setView({
        draft: resizeItem(
          page,
          item,
          round(item.w + dx) - item.w,
          round(item.h + dy) - item.h,
        ),
      })
      return
    }
    const box = bounds(items)
    const match = alignment(
      page,
      items,
      round(box.x + dx) - box.x,
      round(box.y + dy) - box.y,
      guides && !event.altKey ? Math.min(1.5, 4 / scale) : 0,
    )
    const draft = moveItems(page, items, match.dx, match.dy)
    setView({ draft, guides: match })
  }
  function finish() {
    if (view.draft) editor.layout(view.draft)
    else if (drag.current?.items.length && selected.length > 1)
      select(drag.current.clicked)
    const box = view.marquee
    if (box) {
      const hits = preview.layers
        .filter(
          (l) =>
            !l.locked &&
            !hidden(l) &&
            l.x < box.x + box.w &&
            l.x + l.w > box.x &&
            l.y < box.y + box.h &&
            l.y + l.h > box.y,
        )
        .map((l) => l.id)
      editor.setIds(
        drag.current?.extend
          ? [...new Set([...selected.map((l) => l.id), ...hits])]
          : hits,
      )
    }
    drag.current = null
    setView({})
  }
  function drop(event: React.DragEvent) {
    event.preventDefault()
    setOver(false)
    const [name, binding] = event.dataTransfer.getData(transfer).split('|')
    const type = elements.find((key) => key === name)
    if (!type) return
    const field = fieldKeys.find((key) => key === binding)
    const pos = point(event)
    const round = (v: number) => (snap ? Math.round(v) : Math.round(v * 10) / 10)
    editor.add(type, { x: round(pos.x), y: round(pos.y), ...(field ? { field } : {}) })
  }
  const tool = (
    label: string,
    icon: React.ReactNode,
    action: () => void,
    pressed?: boolean,
  ) => (
    <Button
      aria-label={label}
      title={label}
      size="icon"
      variant="ghost"
      aria-pressed={pressed}
      className="size-8 aria-pressed:bg-accent aria-pressed:text-brand-ink"
      onClick={action}
    >
      {icon}
    </Button>
  )
  return (
    <div className="print-stage">
      <div className="flex flex-wrap items-center justify-center gap-1 border-b border-border bg-card p-1.5">
        {sheets.length > 1 && (
          <select
            className="rounded-md border border-border bg-card px-2 py-1 text-xs"
            aria-label="Editor page"
            value={current}
            onChange={(event) => {
              setSheetIndex(Number(event.target.value))
              select('')
            }}
          >
            {sheets.map((_, index) => (
              <option
                key={index}
                value={index}
              >
                Page {index + 1} of {sheets.length}
              </option>
            ))}
          </select>
        )}
        {tool('Zoom out', <Minus size={15} />, () => setZoom(Math.max(10, percent - 10)))}
        <button
          className="w-12 text-xs tabular-nums"
          title="Reset to 100%"
          onClick={() => setZoom(100)}
        >
          {percent}%
        </button>
        {tool('Zoom in', <Plus size={15} />, () => setZoom(Math.min(500, percent + 10)))}
        {tool('Fit page', <Scan size={16} />, () => setZoom(null), zoom === null)}
        <span className="mx-1 h-4 border-l border-border" />
        {tool(
          'Millimetre rulers',
          <RulerIcon size={16} />,
          () => setRulers(!rulers),
          rulers,
        )}
        {tool('Show grid', <Grid2X2 size={16} />, () => setGrid(!grid), grid)}
        {tool(
          'Alignment guides',
          <ScanLine size={16} />,
          () => setGuides(!guides),
          guides,
        )}
        {tool('Snap to millimetres', <Magnet size={16} />, () => setSnap(!snap), snap)}
      </div>
      <div
        className="print-mat"
        ref={mat}
        onPointerDown={(event) => {
          if (!sheet.current?.contains(event.target as Node)) select('')
        }}
      >
        <div
          className="print-board"
          style={{ width: width + 64, height: height + 64 }}
        >
          {rulers && (
            <>
              <div className="ruler-unit">mm</div>
              <Ruler
                mm={page.width}
                scale={scale}
              />
              <Ruler
                mm={page.height}
                scale={scale}
                vertical
              />
            </>
          )}
          <div
            ref={sheet}
            className="print-sheet"
            data-over={over}
            style={{ width, height }}
            onDragOver={(event) => {
              if (event.dataTransfer.types.includes(transfer)) {
                event.preventDefault()
                event.dataTransfer.dropEffect = 'copy'
                setOver(true)
              }
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node))
                setOver(false)
            }}
            onDrop={drop}
            onPointerDown={begin}
            onPointerMove={update}
            onPointerUp={finish}
            onLostPointerCapture={() => {
              drag.current = null
              setView({})
            }}
          >
            <Artwork
              page={preview}
              fields={fields}
            />
            {grid && (
              <div
                className="print-grid"
                style={{ backgroundSize: 5 * scale + 'px ' + 5 * scale + 'px' }}
              />
            )}
            {preview.layers.map((layer) =>
              hidden(layer) || layer.locked ? null : (
                <button
                  key={layer.id}
                  type="button"
                  data-layer={layer.id}
                  aria-label={'Edit ' + caption(layer)}
                  aria-pressed={chosen.includes(layer)}
                  className="print-target"
                  style={position(layer)}
                  onClick={(e) => {
                    if (e.detail === 0)
                      select(layer.id, e.shiftKey || e.ctrlKey || e.metaKey)
                  }}
                >
                  {layer.id === editor.current?.id && (
                    <span
                      data-resize
                      className="print-handle"
                    />
                  )}
                </button>
              ),
            )}
            {group && chosen.length > 1 && (
              <div
                className="studio-selection"
                style={position(group)}
              />
            )}
            {view.marquee && (
              <div
                className="studio-selection marquee"
                style={position(view.marquee)}
              />
            )}
            {view.guides?.x !== undefined && (
              <div
                className="studio-guide"
                style={{ left: view.guides.x * scale, top: 0, bottom: 0, width: 1 }}
              />
            )}
            {view.guides?.y !== undefined && (
              <div
                className="studio-guide"
                style={{ top: view.guides.y * scale, left: 0, right: 0, height: 1 }}
              />
            )}
          </div>
        </div>
      </div>
      <div className="studio-status">
        <span>
          {page.width} × {page.height} mm
        </span>
        {!sheets.length ? (
          <span className="text-destructive">Content exceeds paper</span>
        ) : group ? (
          <span>
            {chosen.length > 1 ? chosen.length + ' selected · ' : ''}X{' '}
            {group.x.toFixed(1)} · Y {group.y.toFixed(1)} mm
          </span>
        ) : (
          <span>Drag fields onto the paper</span>
        )}
      </div>
    </div>
  )
}
