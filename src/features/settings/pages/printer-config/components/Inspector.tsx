import { TableEditor } from './TableEditor'
import { CustomInputs } from './CustomInputs'
import { VisibilityRules } from './VisibilityRules'
import { collapsed as skipsSpace } from '../content/visibility'
import { Numeric } from './Numeric'
import { anchors, spacingAnchor } from '../content/geometry'
import { caption } from '../content/templates'
import { MultiSelection } from './MultiSelection'
import { Checkbox } from '@/components/ui/choice'
import { useState } from 'react'
import {
  ArrowUp,
  ArrowDown,
  Trash2,
  Copy,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  AlignLeft,
  AlignRight,
  AlignCenter,
  Bold,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/input'
import { fieldKeys, fonts } from '../types'
import { resize } from '../content/templates'
import { papers } from '../constants/paper'
import type { Editor } from '../hooks/use-editor'

export function Inspector({
  editor,
  changeInput,
  previewControls,
}: {
  editor: Editor
  previewControls: React.ReactNode
  changeInput: (key: string, value: string) => void
}) {
  const { page, current: item, patch } = editor
  const preset = papers.find((p) => p.width === page.width && p.height === page.height)
  const [custom, setCustom] = useState<typeof page | undefined>()
  const [scale, setScale] = useState(false)
  const available = item ? anchors(page, item.id) : []
  const placed =
    item && editor.sheets.flatMap((sheet) => sheet.layers).find((l) => l.id === item.id)
  const localY = placed?.y ?? item?.y ?? 0
  const yOrigin = item?.after ? Math.max(0, localY - (item.gap ?? 0)) : 0
  const anchor = item && spacingAnchor(page, item)
  const collapsed =
    !!item?.after && (skipsSpace(item) || (!!anchor && skipsSpace(anchor)))
  function tool(
    label: string,
    icon: React.ReactNode,
    click: () => void,
    pressed?: boolean,
    disabled = false,
  ) {
    return (
      <Button
        key={label}
        size="icon"
        variant="ghost"
        className="size-8 aria-pressed:bg-accent aria-pressed:text-brand-ink"
        aria-label={label}
        title={label}
        aria-pressed={pressed}
        disabled={disabled}
        onClick={click}
      >
        {icon}
      </Button>
    )
  }
  const table = item?.type === 'Dynamic table'
  const text = table || item?.type === 'Text' || item?.type === 'Field'
  const relative = !!(item?.after && item.fromTop)
  const ordered = available
    .filter((layer) => layer.type !== 'Dynamic table')
    .sort((a, b) => a.y - b.y || a.x - b.x)
  const previous =
    item &&
    ordered
      .filter((layer) => layer.y < item.y || (layer.y === item.y && layer.x <= item.x))
      .at(-1)
  return (
    <aside className="print-inspector">
      {previewControls}
      <CustomInputs
        page={page}
        values={editor.fields.inputs}
        change={changeInput}
      />
      <h2>Paper</h2>
      <Select
        aria-label="Paper size"
        value={custom === page ? 'Custom' : (preset?.name ?? 'Custom')}
        onChange={(e) => {
          const paper = papers.find((p) => p.name === e.target.value)
          setCustom(paper ? undefined : page)
          if (paper) editor.layout(resize(page, paper.width, paper.height, scale))
        }}
      >
        {papers.map((p) => (
          <option key={p.name}>{p.name}</option>
        ))}
        <option>Custom</option>
      </Select>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Numeric
          label="Width (mm)"
          value={page.width}
          min={30}
          max={297}
          editor={editor}
          field="width"
          scale={scale}
        />
        <Numeric
          label="Height (mm)"
          value={page.height}
          min={20}
          editor={editor}
          field="height"
          scale={scale}
        />
      </div>
      <div className="mt-3">
        <Checkbox
          label="Scale artwork with paper"
          checked={scale}
          onChange={(e) => setScale(e.target.checked)}
        />
      </div>
      <hr className="my-4 border-border" />
      {editor.selected.length > 1 ? (
        <MultiSelection editor={editor} />
      ) : !item ? (
        <>
          <h2>Element properties</h2>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Select an element on the page or in Layers. Drag to move it and pull the
            corner to resize.
          </p>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            Arrow keys move by 1 mm. Hold Alt for finer placement. Shift-click or drag
            over empty paper to select multiple elements.
          </p>
        </>
      ) : (
        <div key={item.id}>
          <h2 className="flex items-center justify-between">
            {item.type}
            <span>
              {tool(
                item.hidden ? 'Show element' : 'Hide element',
                item.hidden ? <EyeOff size={15} /> : <Eye size={15} />,
                () => patch({ hidden: !item.hidden }),
                item.hidden,
              )}
              {tool(
                item.locked ? 'Unlock element' : 'Lock element',
                item.locked ? <Lock size={15} /> : <Unlock size={15} />,
                () => patch({ locked: !item.locked }),
                item.locked,
              )}
            </span>
          </h2>
          {editor.selectedGroup && (
            <div className="mb-4 rounded-lg border border-border p-2">
              <strong className="text-xs">{editor.selectedGroup.name}</strong>
              <VisibilityRules
                editor={editor}
                target={editor.selectedGroup}
              />
              <Button
                size="sm"
                variant="outline"
                onClick={() => editor.ungroup(editor.selectedGroup!)}
              >
                Ungroup
              </Button>
            </div>
          )}
          <VisibilityRules
            editor={editor}
            target={item}
          />
          <fieldset
            disabled={item.locked}
            className="grid min-w-0 gap-3 disabled:opacity-60"
          >
            {item.type === 'Text' && (
              <label>
                Content
                <Input
                  maxLength={160}
                  value={item.text}
                  onChange={(e) => patch({ text: e.target.value })}
                />
              </label>
            )}
            {['Field', 'QR code', 'Barcode'].includes(item.type) && (
              <label>
                Linked field
                <Select
                  value={item.field}
                  onChange={(e) => patch({ field: e.target.value as typeof item.field })}
                >
                  {fieldKeys
                    .filter(
                      (field) =>
                        item.type !== 'Barcode' ||
                        ['Loan number', 'Packet', 'Customer ID'].includes(field),
                    )
                    .map((key) => (
                      <option key={key}>{key}</option>
                    ))}
                </Select>
              </label>
            )}
            {table && (
              <div className="grid gap-3 rounded-lg border border-border bg-muted/40 p-3">
                <TableEditor
                  item={item}
                  editor={editor}
                />
                <Numeric
                  label="Row height (mm)"
                  field="rowHeight"
                  editor={editor}
                  value={item.rowHeight ?? 6}
                  min={3}
                  max={20}
                />
                <Checkbox
                  label="Show totals"
                  checked={item.totals !== false}
                  onChange={(e) => patch({ totals: e.target.checked })}
                />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  For content below, select After {caption(item)}. Empty tables collapse.
                </p>
              </div>
            )}
            {text && (
              <>
                <div className="grid min-w-0 gap-2">
                  <label>
                    Font
                    <Select
                      aria-label="Font"
                      value={item.font}
                      onChange={(e) =>
                        patch({ font: e.target.value as typeof item.font })
                      }
                    >
                      {fonts.map((font) => (
                        <option key={font}>{font}</option>
                      ))}
                    </Select>
                  </label>
                  <Numeric
                    label="Size (pt)"
                    min={4}
                    max={96}
                    value={item.size}
                    editor={editor}
                    field="size"
                  />
                </div>
                {!table && (
                  <div className="flex justify-between">
                    {tool(
                      'Bold',
                      <Bold size={15} />,
                      () => patch({ bold: !item.bold }),
                      item.bold,
                    )}
                    {(['left', 'center', 'right'] as const).map((align, i) => {
                      const Icon = [AlignLeft, AlignCenter, AlignRight][i]
                      return tool(
                        'Align ' + align,
                        <Icon size={15} />,
                        () => patch({ align }),
                        item.align === align,
                      )
                    })}
                  </div>
                )}
              </>
            )}
            {(text || item.type === 'Box' || item.type === 'Line') && (
              <label className="flex items-center justify-between">
                Ink color
                <input
                  type="color"
                  value={item.color}
                  onChange={(e) => patch({ color: e.target.value })}
                />
              </label>
            )}
            <label>
              Vertical position
              <Select
                aria-label="Vertical position"
                value={relative ? 'row:' + item.after : (item.after ?? '')}
                onChange={(event) => {
                  const key = event.target.value
                  const fromTop = key.startsWith('row:')
                  const anchor = available.find(
                    (layer) => layer.id === (fromTop ? key.slice(4) : key),
                  )
                  patch({
                    after: anchor?.id,
                    fromTop,
                    gap: anchor
                      ? Math.max(
                          0,
                          Math.min(420, item.y - anchor.y - (fromTop ? 0 : anchor.h)),
                        )
                      : undefined,
                  })
                }}
              >
                <option value="">Fixed Y</option>
                <optgroup label="Relative Y - from row top">
                  {ordered.map((layer) => (
                    <option
                      key={layer.id}
                      value={'row:' + layer.id}
                    >
                      Row of {caption(layer)} ({Number(layer.y.toFixed(2))} mm)
                      {layer === previous ? ' - previous' : ''}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Below - from bottom edge">
                  {available.map((layer) => (
                    <option
                      key={layer.id}
                      value={layer.id}
                    >
                      After {caption(layer)} · {layer.type} ({Number(layer.y.toFixed(1))}{' '}
                      mm)
                    </option>
                  ))}
                </optgroup>
              </Select>
            </label>
            {item.after && (
              <div>
                <Numeric
                  label={relative ? 'Row offset (mm)' : 'Gap (mm)'}
                  value={item.gap ?? 0}
                  editor={editor}
                  field="gap"
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  {collapsed
                    ? 'Y follows the collapsed row. Choose Fixed Y to move it.'
                    : relative
                      ? '0 keeps the same row. Add millimetres from the row top.'
                      : 'Editing Y adjusts the gap and keeps this link.'}
                </p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Numeric
                editor={editor}
                field="x"
                label="X (mm)"
                value={item.x}
                max={page.width - item.w}
              />
              <Numeric
                editor={editor}
                field="y"
                label="Y (mm)"
                value={localY}
                yShift={item.y - localY}
                min={yOrigin}
                max={Math.max(yOrigin, page.height - (table ? 0 : item.h))}
                disabled={collapsed}
              />
              <Numeric
                editor={editor}
                field="w"
                label="W (mm)"
                value={item.w}
                min={1}
                max={page.width - item.x}
              />
              <Numeric
                editor={editor}
                field="h"
                disabled={table}
                label="H (mm)"
                value={item.h}
                min={item.type === 'Line' ? 0.1 : 1}
                max={Math.max(item.h, page.height - localY)}
              />
            </div>
            <div className="flex justify-between">
              {tool(
                'Bring forward',
                <ArrowUp size={16} />,
                () => editor.order(1),
                undefined,
                item === page.layers.at(-1),
              )}
              {tool(
                'Send backward',
                <ArrowDown size={16} />,
                () => editor.order(-1),
                undefined,
                item === page.layers[0],
              )}
              {tool('Duplicate', <Copy size={16} />, editor.duplicate)}
              {tool(
                'Delete element',
                <Trash2
                  size={16}
                  className="text-destructive"
                />,
                editor.remove,
              )}
            </div>
          </fieldset>
        </div>
      )}
    </aside>
  )
}
