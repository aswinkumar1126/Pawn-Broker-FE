import { useExportSettings } from '../hooks/use-export-settings'
import { labels, type Options, summaries, type Summary } from '../constants/options'
import { Input, Select } from '@/components/ui/input'
import { RotateCcw } from 'lucide-react'
import { useRef, useState } from 'react'
import { Download, FileSpreadsheet, FileText, Printer, Table2 } from 'lucide-react'
import { useReactToPrint } from 'react-to-print'
import { toast } from 'sonner'
import { operator } from '@/app/demo'
import { useWorkspace } from '@/app/workspace'
import { useTheme } from '@/theme/use-theme'
import { foreground, readableOn } from '@/theme/colors'
import { Modal } from '@/components/ui/overlay'
import { Button } from '@/components/ui/button'
import { protectReport } from '../content/privacy'
import { useDisplaySettings } from '@/features/settings/pages/appearance/hooks/use-display'
import type { Source, Report, ExportChoice } from '../types'
import { selectColumns } from '../content/model'
import { csv, download } from '../api/download'
import { Paper } from './Paper'
import './export.css'

export function ExportButton({
  source,
  choices,
  initial = 'report',
  label = 'Export',
  disabled = false,
  filters,
}: {
  source?: () => Source
  choices?: () => ExportChoice[]
  initial?: string
  label?: string
  disabled?: boolean
  filters?: () => string
}) {
  const [snapshot, setSnapshot] = useState<{
    source: Source
    choices: ExportChoice[]
    id: string
    title?: string
  }>()
  const privacy = useDisplaySettings((s) => s.settings)
  function choose(items: ExportChoice[], id: string, title?: string) {
    const current = items.find((item) => item.id === id)?.load()
    if (!current?.rows.length || !current.columns.length) {
      toast.info('No matching records to export.')
      return
    }
    setSnapshot({
      source: { ...current, filters: filters?.() ?? current.filters },
      choices: items,
      id,
      title,
    })
  }
  return (
    <>
      <Button
        size="sm"
        disabled={disabled}
        onClick={() =>
          choose(
            [
              ...(source
                ? [{ id: 'report', label: 'Standard report', load: source }]
                : []),
              ...(choices?.() ?? []),
            ],
            initial,
          )
        }
      >
        <Download size={16} />
        {label}
      </Button>
      {snapshot && (
        <ExportDialog
          key={snapshot.id}
          source={protectReport(snapshot.source, privacy)}
          choices={snapshot.choices}
          scopeId={snapshot.id}
          initialTitle={snapshot.title}
          change={(id, title) => choose(snapshot.choices, id, title)}
          close={() => setSnapshot(undefined)}
        />
      )}
    </>
  )
}

function ExportDialog({
  source,
  close,
  choices,
  scopeId,
  change,
  initialTitle,
}: {
  source: Source
  close: () => void
  choices: ExportChoice[]
  scopeId: string
  change: (id: string, title: string) => void
  initialTitle?: string
}) {
  const branch = useWorkspace((state) => state.branch)
  const colors = useTheme((state) => state.colors)
  const [date] = useState(() =>
    new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    }),
  )
  const { settings, update, remember, setRemember, persist, reset } =
    useExportSettings(source)
  const { hidden, orientation, totals, options } = settings
  const [title, setTitle] = useState(initialTitle ?? source.title)
  const [busy, setBusy] = useState('')
  const invalid = !title.trim() || !!busy
  function savePreferences() {
    try {
      persist()
    } catch {
      toast.error('Could not store export preferences.')
    }
  }
  function dismiss() {
    savePreferences()
    close()
  }
  const paper = useRef<HTMLDivElement>(null)
  const scope =
    source.scope ?? (source.sample ? 'Component library' : branch.name + ' Branch')
  const count = source.rows.length
  const accent = options.colors ? readableOn(colors.primary, '#ffffff', 5) : '#242424'
  const tint =
    '#' +
    [1, 3, 5]
      .map((i) =>
        Math.round(255 * 0.9 + parseInt(accent.slice(i, i + 2), 16) * 0.1).toString(16),
      )
      .join('')
  const selected = source.columns
    .map((_, i) => i)
    .filter((i) => !hidden.includes(source.columns[i].label))
  const base: Report = {
    ...source,
    columns: source.columns.map((c) => ({
      ...c,
      summary: Object.hasOwn(settings.methods, c.label)
        ? settings.methods[c.label]
        : c.summary,
    })),
    title: title.trim(),
    options,
    orientation,
    accent,
    ink: foreground(accent),
    tint,
    meta:
      scope +
      '   /   ' +
      count +
      (count === 1 ? ' record' : ' records') +
      (source.sample === false ? '' : '   /   Sample data'),
    preparedBy: 'Prepared by ' + (source.author ?? operator.name),
    printedAt: date + ' IST',
  }
  const report = selectColumns(
    { ...base, rows: totals && source.grouped ? source.grouped : source.rows },
    selected,
  )
  const numeric = report.columns.filter(
    (c, i) =>
      c.format &&
      report.rows.some((row) => row.kind === 'data' && typeof row.cells[i] === 'number'),
  )
  const print = useReactToPrint({
    contentRef: paper,
    documentTitle: report.title,
    pageStyle:
      '@page { size: A4 ' +
      orientation +
      '; margin: 0; } body { margin:0; color-scheme:light; }',
    onPrintError: () => toast.error('Could not open print preview.'),
  })
  async function run(format: 'pdf' | 'xlsx' | 'csv') {
    setBusy(format)
    try {
      let blob: Blob
      if (format === 'csv') blob = csv(report)
      else if (format === 'pdf') blob = await (await import('../api/pdf')).pdf(report)
      else blob = await (await import('../api/excel')).excel(report)
      const customName = report.title
        .replace(/[^\p{L}\p{M}\p{N} _-]+/gu, '')
        .trim()
        .replace(/\s+/g, '-')
      download(
        blob,
        (report.title !== source.title && customName ? customName : source.filename) +
          '.' +
          format,
      )
      dismiss()
    } catch {
      toast.error('Export failed. Try another format or use Print.')
    } finally {
      setBusy('')
    }
  }
  return (
    <Modal
      wide
      open
      onOpenChange={(value) => {
        if (!value && !busy) dismiss()
      }}
      title="Print and export"
    >
      <div className="export-layout">
        <div className="export-controls">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              {scope} / {count} matching {count === 1 ? 'record' : 'records'}
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                reset()
                setTitle(source.title)
              }}
            >
              <RotateCcw size={13} />
              Reset
            </Button>
          </div>
          {choices.length > 1 && (
            <label className="mb-3 grid gap-2 font-semibold">
              Export scope
              <Select
                aria-label="Export scope"
                value={scopeId}
                onChange={(event) => {
                  savePreferences()
                  change(event.target.value, title)
                }}
              >
                {choices.map((item) => (
                  <option
                    key={item.id}
                    value={item.id}
                  >
                    {item.label}
                  </option>
                ))}
              </Select>
            </label>
          )}
          <label className="grid gap-2 font-semibold">
            Report title
            <Input
              required
              maxLength={100}
              value={title}
              placeholder="Enter report title"
              aria-invalid={!title.trim()}
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>
          {!title.trim() && (
            <p
              role="alert"
              className="mt-1 text-xs text-destructive"
            >
              Enter a title before exporting.
            </p>
          )}
          <fieldset>
            <legend>Page setup</legend>
            <div className="flex items-center gap-2">
              <div className="flex rounded-xl bg-muted p-1">
                {(['portrait', 'landscape'] as const).map((value) => (
                  <Button
                    key={value}
                    size="sm"
                    className="capitalize"
                    variant={orientation === value ? 'primary' : 'ghost'}
                    aria-pressed={orientation === value}
                    onClick={() => update({ orientation: value })}
                  >
                    {value}
                  </Button>
                ))}
              </div>
              <Select
                aria-label="Font size"
                className="px-1 text-xs"
                value={options.fontSize}
                onChange={(event) =>
                  update({
                    options: {
                      ...options,
                      fontSize: event.target.value as Options['fontSize'],
                    },
                  })
                }
              >
                <option value="small">Small (9px)</option>
                <option value="medium">Medium (11px)</option>
                <option value="large">Large (12px)</option>
              </Select>
            </div>
          </fieldset>
          <fieldset>
            <legend>
              Columns ({selected.length}/{source.columns.length})
            </legend>
            <div className="export-options">
              <label className="col-span-2 font-semibold">
                <input
                  type="checkbox"
                  checked={!hidden.length}
                  onChange={(e) =>
                    update({
                      hidden: e.target.checked
                        ? []
                        : source.columns.slice(1).map((c) => c.label),
                    })
                  }
                />
                All columns
              </label>
              {source.columns.map(({ label }, i) => {
                const checked = !hidden.includes(label)
                return (
                  <label key={label}>
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={(totals && i === 0) || (checked && selected.length === 1)}
                      onChange={() =>
                        update({
                          hidden: checked
                            ? [...hidden, label]
                            : hidden.filter((item) => item !== label),
                        })
                      }
                    />
                    {label}
                  </label>
                )
              })}
            </div>
          </fieldset>
          {options.showSummary && numeric.length > 0 && (
            <fieldset>
              <legend>Column summaries</legend>
              <div className="grid gap-2">
                {numeric.map((c) => (
                  <label
                    key={c.label}
                    className="grid grid-cols-2 items-center gap-2 text-xs"
                  >
                    <span
                      className="truncate"
                      title={c.label}
                    >
                      {c.label}
                    </span>
                    <Select
                      aria-label={c.label + ' summary'}
                      value={c.summary ?? 'Sum'}
                      onChange={(e) =>
                        update({
                          methods: {
                            ...settings.methods,
                            [c.label]: e.target.value as Summary,
                          },
                        })
                      }
                    >
                      {summaries.map((value) => (
                        <option key={value}>{value}</option>
                      ))}
                    </Select>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <fieldset>
            <legend>On the page</legend>
            <div className="export-options">
              {source.grouped && (
                <label className="col-span-2">
                  <input
                    type="checkbox"
                    checked={totals}
                    onChange={() =>
                      update({
                        totals: !totals,
                        hidden: hidden.filter(
                          (label) => label !== source.columns[0].label,
                        ),
                      })
                    }
                  />
                  Group by status with totals
                </label>
              )}
              {(Object.keys(labels) as (keyof typeof labels)[])
                .filter(
                  (key) =>
                    key !== 'highlights' ||
                    source.rows.some((row) => row.tones?.some(Boolean)),
                )
                .map((key) => (
                  <label key={key}>
                    <input
                      type="checkbox"
                      checked={options[key]}
                      disabled={
                        (key === 'highlights' && !options.colors) ||
                        (key === 'showSummary' && numeric.length === 0)
                      }
                      onChange={() =>
                        update({ options: { ...options, [key]: !options[key] } })
                      }
                    />
                    {labels[key]}
                  </label>
                ))}
            </div>
          </fieldset>
        </div>
        <Paper
          ref={paper}
          report={report}
        />
      </div>
      <div className="export-actions">
        <label className="remember-options">
          <input
            type="checkbox"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
          />
          Remember these choices
        </label>
        <Button
          variant="outline"
          size="sm"
          disabled={invalid}
          onClick={() => run('csv')}
        >
          <Table2 size={16} />
          Export CSV
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={invalid}
          loading={busy === 'xlsx'}
          onClick={() => run('xlsx')}
        >
          <FileSpreadsheet size={16} />
          Excel
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={invalid}
          onClick={() => {
            savePreferences()
            print()
          }}
        >
          <Printer size={16} />
          Print
        </Button>
        <Button
          size="sm"
          disabled={invalid}
          loading={busy === 'pdf'}
          onClick={() => run('pdf')}
        >
          <FileText size={16} />
          Download PDF
        </Button>
      </div>
    </Modal>
  )
}
