import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { legacySections, linkSections } from './content/legacy'
import { ReceiptTypePicker } from './components/ReceiptTypePicker'
import { hidden, usesReceiptType } from './content/visibility'
import type { ReceiptType } from './types'
import { useFullscreen } from './hooks/use-fullscreen'
import { Maximize2, Minimize2 } from 'lucide-react'

import { Templates } from './components/Templates'
import { useMemo, useState } from 'react'
import { LayoutTemplate, Eye, Printer, Save, RotateCcw, Undo2, Redo2 } from 'lucide-react'
import { useWorkspace } from '@/app/workspace'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/input'
import { PageHeader } from '@/components/ui/page-header'
import { ConfirmDialog } from '@/components/ui/overlay'
import { UnsavedChangesGuard } from '@/components/ui/unsaved-changes'
import type { Branch } from '@/app/demo'
import { documentKinds, type Kind } from './types'
import { starter } from './content/templates'
import { printFields } from './content/fields'
import { useEditor } from './hooks/use-editor'
import { Stage } from './components/Stage'
import { Inspector } from './components/Inspector'
import { Tools } from './components/Tools'
import { PrinterSettings } from './components/PrinterSettings'
import { PrintPreview } from './components/PrintPreview'
import './studio.css'

export function PrinterConfigPage() {
  const branch = useWorkspace((state) => state.branch)
  const { full, toggle } = useFullscreen()
  const [kind, setKind] = useState<Kind>('Loan receipt')
  return (
    <Studio
      full={full}
      toggle={toggle}
      key={branch.name + kind}
      branch={branch}
      kind={kind}
      changeKind={setKind}
    />
  )
}

function Studio({
  full,
  toggle,
  branch,
  kind,
  changeKind,
}: {
  full: boolean
  toggle: () => void
  branch: Branch
  kind: Kind
  changeKind: (kind: Kind) => void
}) {
  const format = useDisplay()
  const [mode, setMode] = useState<ReceiptType>('Both')
  const [inputs, setInputs] = useState<Record<string, string>>({})
  const [loan, setLoan] = useState(branch.loans[0])
  const fields = useMemo(
    () => printFields(loan, branch, new Date(), mode, inputs),
    [loan, branch, mode, inputs],
  )
  const editor = useEditor(branch, kind, fields)
  const { profile } = editor
  const [dialog, setDialog] = useState<
    'templates' | 'printer' | 'preview' | 'reset' | null
  >(null)
  const [next, setNext] = useState<Kind>()
  const close = () => setDialog(null)
  return (
    <main
      className="studio-page"
      data-full={full}
    >
      <PageHeader
        title="Printer config"
        description={
          branch.name + ' · Design templates and set printer preferences for this device.'
        }
        actions={
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap max-sm:[&>button]:px-1.5">
            <Button
              size="sm"
              variant="outline"
              onClick={toggle}
            >
              {full ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
              {full ? 'Exit full screen' : 'Full screen'}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setDialog('printer')}
            >
              <Printer size={15} />
              Printer settings
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={
                !editor.sheets.length || !editor.page.layers.some((item) => !hidden(item))
              }
              onClick={() => setDialog('preview')}
            >
              <Eye size={15} />
              Preview
            </Button>
            <Button
              size="sm"
              onClick={editor.save}
            >
              <Save size={15} />
              Save settings
            </Button>
          </div>
        }
      />
      {editor.loadFailed && (
        <p
          role="alert"
          className="mb-3 text-destructive"
        >
          Stored settings could not be read. Saving this starter will replace them.
        </p>
      )}
      <div
        className="print-studio"
        onKeyDown={(event) => {
          if ((event.target as HTMLElement).closest('input,textarea,select')) return
          const key = event.key
          if (event.ctrlKey || event.metaKey) {
            if (key.toLowerCase() === 'z') {
              event.preventDefault()
              if (event.shiftKey) editor.redo()
              else editor.undo()
            }
            if (key.toLowerCase() === 'y') {
              event.preventDefault()
              editor.redo()
            }
            if (key.toLowerCase() === 's') {
              event.preventDefault()
              editor.save()
            }
            if (key.toLowerCase() === 'a') {
              event.preventDefault()
              editor.setIds(
                editor.page.layers
                  .filter((l) => !hidden(l) && !l.locked)
                  .map((l) => l.id),
              )
            }
            if (key.toLowerCase() === 'd') {
              event.preventDefault()
              editor.duplicate()
            }
            return
          }
          if (key === 'Escape') editor.select('')
          if (!editor.selected.length) return
          if (key === 'Delete') editor.remove()
          if (key.startsWith('Arrow')) {
            event.preventDefault()
            const delta = event.altKey ? 0.1 : 1
            editor.move(
              key === 'ArrowRight' ? delta : key === 'ArrowLeft' ? -delta : 0,
              key === 'ArrowDown' ? delta : key === 'ArrowUp' ? -delta : 0,
            )
          }
        }}
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
          <Select
            className="w-auto max-w-full font-semibold"
            aria-label="Document type"
            value={kind}
            onChange={(event) => {
              const value = event.target.value as Kind
              if (editor.dirty) setNext(value)
              else changeKind(value)
            }}
          >
            {documentKinds.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </Select>
          <Select
            className="w-auto max-w-full"
            aria-label="Sample loan"
            value={loan.reference}
            onChange={(event) => {
              setInputs({})
              setLoan(
                branch.loans.find((item) => item.reference === event.target.value) ??
                  loan,
              )
            }}
          >
            {branch.loans.map((item) => (
              <option
                key={item.reference}
                value={item.reference}
              >
                {item.reference} · {format.customer(item.customer.label)}
              </option>
            ))}
          </Select>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setDialog('templates')}
          >
            <LayoutTemplate size={15} />
            Templates
          </Button>
          <div className="flex gap-1">
            <Button
              size="icon"
              variant="ghost"
              title="Undo"
              aria-label="Undo"
              disabled={!editor.canUndo}
              onClick={editor.undo}
            >
              <Undo2 size={17} />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              title="Redo"
              aria-label="Redo"
              disabled={!editor.canRedo}
              onClick={editor.redo}
            >
              <Redo2 size={17} />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              title="Reset layout"
              aria-label="Reset layout"
              onClick={() => setDialog('reset')}
            >
              <RotateCcw size={16} />
            </Button>
          </div>

          <div className="ml-auto min-w-0 text-right text-xs text-muted-foreground">
            <strong className="block max-w-48 truncate text-brand-ink">
              {!profile.active
                ? 'Printing disabled'
                : profile.printer
                  ? profile.printer + ' × ' + profile.copies
                  : 'Printing menu'}
            </strong>
            {editor.dirty ? 'Unsaved edits' : 'Ready'}
          </div>
        </div>
        <div className="print-workbench">
          <Tools editor={editor} />
          <Stage
            editor={editor}
            fields={fields}
          />
          <Inspector
            previewControls={
              <div className="mb-3">
                {kind === 'Loan receipt' &&
                  (usesReceiptType(editor.page) ? (
                    <ReceiptTypePicker
                      value={mode}
                      change={setMode}
                    />
                  ) : legacySections(editor.page) ? (
                    <Button
                      size="sm"
                      variant="outline"
                      title="Add visibility rules and link following rows. Undo is available."
                      onClick={() => {
                        editor.layout(linkSections(editor.page))
                        setMode('Both')
                      }}
                    >
                      Link receipt sections
                    </Button>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      Select an element to add visibility rules.
                    </span>
                  ))}
              </div>
            }
            editor={editor}
            changeInput={(key, value) =>
              setInputs((current) => ({ ...current, [key]: value }))
            }
          />
        </div>
      </div>
      {dialog === 'templates' && (
        <Templates
          branch={branch}
          kind={kind}
          page={profile.layout}
          fields={fields}
          load={(page) => {
            editor.layout(page)
            editor.select('')
          }}
          close={close}
        />
      )}
      <UnsavedChangesGuard dirty={editor.dirty} />
      {dialog === 'printer' && (
        <PrinterSettings
          kind={kind}
          profile={profile}
          close={close}
          apply={editor.commit}
        />
      )}
      {dialog === 'preview' && (
        <PrintPreview
          draft={{ kind, profile, mode, inputs }}
          loan={loan}
          branch={branch}
          close={close}
        />
      )}
      <ConfirmDialog
        open={dialog === 'reset'}
        onOpenChange={close}
        title="Reset layout?"
        description="Restore the starter design and keep the selected printer. You can undo this change."
        confirmLabel="Reset layout"
        onConfirm={() => {
          editor.layout(starter(kind).layout)
          editor.select('')
        }}
      />
      <ConfirmDialog
        open={!!next}
        onOpenChange={() => setNext(undefined)}
        title="Discard template edits?"
        description="Switching documents will discard changes since your last save."
        confirmLabel="Discard edits"
        onConfirm={() => {
          if (next) changeKind(next)
        }}
      />
    </main>
  )
}
