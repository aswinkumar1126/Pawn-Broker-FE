import { CustomInputs } from './CustomInputs'
import { ReceiptTypePicker } from './ReceiptTypePicker'
import { paginate } from '../content/pagination'
import { resolveLayout } from '../content/geometry'
import { hidden, usesReceiptType } from '../content/visibility'
import type { ReceiptType, Layout } from '../types'
import { useCallback, useMemo, useRef, useState } from 'react'
import { useReactToPrint } from 'react-to-print'
import { toast } from 'sonner'
import { Download, Printer, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/overlay'
import { Select } from '@/components/ui/input'
import type { Loan, Branch } from '@/app/demo'
import { documentKinds, type Kind, type Profile } from '../types'
import { readProfile } from '../api/profiles'
import { documentPdf } from '../api/pdf'
import { send } from '../api/printing'
import { printFields } from '../content/fields'
import { Artwork } from './Artwork'

type Props = {
  branch: Branch
  loan: Loan
  close: () => void
  draft?: {
    kind: Kind
    profile: Profile
    mode: ReceiptType
    inputs: Record<string, string>
  }
}
export function PrintPreview({ branch, loan, close, draft }: Props) {
  const [inputs, setInputs] = useState<Record<string, string>>(draft?.inputs ?? {})
  const [mode, setMode] = useState<ReceiptType>(draft?.mode ?? 'Both')
  const [kind, setKind] = useState<Kind>(draft?.kind ?? 'Loan receipt')
  const profile = useMemo(() => {
    try {
      return draft?.profile ?? readProfile(branch, kind)
    } catch {
      return null
    }
  }, [branch, kind, draft])
  return (
    <Modal
      open
      title="Print preview"
      onOpenChange={(open) => {
        if (!open) close()
      }}
    >
      {!draft && (
        <Select
          className="mb-3"
          aria-label="Document type"
          value={kind}
          onChange={(event) => {
            setInputs({})
            setKind(event.target.value as Kind)
          }}
        >
          {documentKinds.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </Select>
      )}
      {kind === 'Loan receipt' && profile && usesReceiptType(profile.layout) && (
        <div className="mb-3">
          <ReceiptTypePicker
            value={mode}
            change={setMode}
          />
        </div>
      )}
      {!profile ? (
        <p role="alert">Cannot load printer settings. Check browser storage.</p>
      ) : !profile.active && !draft ? (
        <p>Printing is disabled for this document. Enable it in Printer config.</p>
      ) : (
        <>
          <CustomInputs
            page={profile.layout}
            values={{ ...loan.printValues, ...inputs }}
            change={(key, value) =>
              setInputs((current) => ({ ...current, [key]: value }))
            }
          />
          <Output
            inputs={inputs}
            key={kind + mode}
            mode={kind === 'Loan receipt' ? mode : 'Both'}
            kind={kind}
            profile={profile}
            branch={branch}
            loan={loan}
          />
        </>
      )}
    </Modal>
  )
}

function Output({
  inputs,
  mode,
  profile,
  kind,
  branch,
  loan,
}: {
  inputs: Record<string, string>
  mode: ReceiptType
  profile: Profile
  kind: Kind
  branch: Branch
  loan: Loan
}) {
  const { layout, printer, copies, active } = profile
  const fields = useMemo(
    () => printFields(loan, branch, new Date(), mode, inputs),
    [loan, branch, mode, inputs],
  )
  const title = kind + ' - ' + loan.reference
  const paper = useRef<HTMLDivElement>(null)
  const sheets = useMemo(() => paginate(resolveLayout(layout, fields)), [layout, fields])
  const [rendered, setRendered] = useState<Set<Layout>>(() => new Set())
  const onReady = useCallback(
    (sheet: Layout, ok: boolean) => {
      setRendered((previous) => {
        const next = new Set([...previous].filter((item) => sheets.includes(item)))
        if (ok) next.add(sheet)
        else next.delete(sheet)
        return next
      })
    },
    [sheets],
  )
  const ready = sheets.length > 0 && sheets.every((sheet) => rendered.has(sheet))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const size = layout.width + 'mm ' + layout.height + 'mm'
  const print = useReactToPrint({
    contentRef: paper,
    ignoreGlobalStyles: true,
    documentTitle: title,
    pageStyle:
      '@page{size:' +
      size +
      ';margin:0} body{margin:0}body>div{width:100%!important}canvas{display:block!important;width:' +
      layout.width +
      'mm!important;height:' +
      layout.height +
      'mm!important} .print-sheet{width:' +
      layout.width +
      'mm;height:' +
      layout.height +
      'mm;break-inside:avoid;page-break-inside:avoid} .print-sheet:not(:last-child){break-after:page;page-break-after:always} .print-sheet span{display:none}',
  })
  async function run(direct: boolean) {
    if (!paper.current || busy || !ready) return
    const canvases = Array.from(paper.current.querySelectorAll('canvas'))
    if (canvases.length !== sheets.length) return
    setBusy(true)
    setError('')
    try {
      if (direct) {
        await send(profile, title, canvases)
        toast.success('Job sent to ' + printer)
      } else {
        const pdf = await documentPdf(canvases, layout, title)
        const url = URL.createObjectURL(
          new Blob([new Uint8Array(await pdf.save())], { type: 'application/pdf' }),
        )
        const link = document.createElement('a')
        link.download = title + '.pdf'
        link.href = url
        link.click()
        setTimeout(() => URL.revokeObjectURL(url), 30000)
      }
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'Could not prepare or send the document. Check the printer.',
      )
    } finally {
      setBusy(false)
    }
  }
  if (!sheets.length)
    return (
      <p role="alert">
        This layout extends beyond the paper. Adjust the spacing in Printer config.
      </p>
    )
  if (!sheets.some((sheet) => sheet.layers.some((item) => !hidden(item))))
    return (
      <p role="alert">No visible elements for this record. Check the visibility rules.</p>
    )
  return (
    <>
      <div className="flex justify-between gap-2 text-xs text-muted-foreground">
        <span>{title}</span>
        <span>
          {layout.width} × {layout.height} mm{' '}
          {sheets.length > 1 && ' / ' + sheets.length + ' pages'}
        </span>
      </div>
      <div className="my-3 max-h-[50dvh] overflow-auto rounded-lg bg-muted p-4">
        <div
          ref={paper}
          className="mx-auto grid gap-4"
          style={{ width: 'min(100%, ' + layout.width * 4 + 'px)' }}
        >
          {sheets.map((sheet, i) => (
            <div
              key={i}
              className="print-sheet relative bg-white shadow-md"
              aria-label={'Page ' + (i + 1) + ' of ' + sheets.length}
              style={{ aspectRatio: layout.width + '/' + layout.height }}
            >
              <Artwork
                page={sheet}
                fields={fields}
                output
                onReady={onReady}
              />
            </div>
          ))}
        </div>
      </div>
      <p className="mb-3 text-xs text-muted-foreground">
        Sample data · Use actual size and zero margins if the print window opens.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="outline"
          disabled={!ready || busy}
          onClick={() => run(false)}
        >
          <Download size={15} />
          PDF
        </Button>
        <Button
          size="sm"
          disabled={!ready || busy || !active}
          variant={printer ? 'outline' : 'primary'}
          onClick={() => print()}
        >
          <Printer size={15} />
          Print
        </Button>
        {printer && (
          <Button
            className="w-full"
            size="sm"
            disabled={!ready || busy || !active}
            onClick={() => run(true)}
          >
            <Send size={15} />
            Send {copies} × to {printer}
          </Button>
        )}
      </div>
      {error && (
        <p
          role="alert"
          className="mt-3 text-destructive"
        >
          {error}
        </p>
      )}
    </>
  )
}
