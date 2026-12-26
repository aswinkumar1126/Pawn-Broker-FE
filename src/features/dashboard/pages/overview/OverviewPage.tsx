import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { GridApi } from 'ag-grid-community'
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  Plus,
  Inbox,
  Maximize2,
  Minimize2,
  Move,
  Check,
  ShieldCheck,
  CalendarDays,
} from 'lucide-react'
import { useWorkspace } from '@/app/workspace'
import { useActivity } from '@/app/activity'
import type { Loan } from '@/app/demo'
import { LoanList } from '@/components/business/loan-list'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useApprovals } from '@/features/approvals/pages/desk/hooks/use-approvals'
import { ExportButton } from '@/features/report-export/components/ExportButton'
import { filteredRows, filterText } from '@/features/report-export/content/model'
import { loanSource } from '@/features/loans/pages/register/content/export'
import { useWidgets } from './hooks/use-widgets'
import { Customize } from './components/Customize'
import { CashFlow } from './components/CashFlow'
import { StatusChart } from './components/StatusChart'
import { Portfolio } from './components/Portfolio'
import { Layouts } from './components/Layouts'
import { Canvas } from './components/Canvas'
import { Branches, Goals } from './components/Analytics'
import { Report } from './components/Report'
import type { Metric, ReportView, Widget } from './types'
import { periods } from './constants/options'
import { period } from './content/series'
import './overview.css'
import './components/builder.css'

function RecentLoans() {
  const loans = useWorkspace((s) => s.branch.loans)
  const recent = useRef<GridApi<Loan> | null>(null)
  return (
    <Card className="overflow-hidden p-0">
      <div className="db-line px-5 py-4">
        <h2>Recent loans</h2>
        <div className="flex flex-wrap items-center gap-3">
          <ExportButton
            filters={() => filterText(recent.current, '', 'Recent loans')}
            source={() => loanSource(filteredRows(recent.current), 'Recent loans')}
          />
          <Link
            className="inline-flex items-center gap-1 text-sm font-medium text-brand-ink"
            to="/loans"
          >
            View all <ArrowRight size={15} />
          </Link>
        </div>
      </div>
      <LoanList
        onReady={(api) => {
          recent.current = api
        }}
        loans={loans.slice(0, 5)}
      />
    </Card>
  )
}
function Queue({ approval = false }: { approval?: boolean }) {
  const done = useActivity((s) => s.done)
  const tasks = useWorkspace((s) => s.branch.alerts).filter(
    (l) => !done.includes(l.reference),
  )
  const requests = useApprovals((s) => s.book.requests)
  const Icon = approval ? ShieldCheck : Inbox
  return (
    <Link
      to={approval ? '/approvals' : '/tasks'}
      className="db-queue"
    >
      <span>
        <Icon size={18} />
      </span>
      <div>
        <h2>{approval ? 'Approval queue' : 'Task inbox'}</h2>
        <p className="db-caption">
          {approval
            ? requests.filter((r) => r.status === 'Pending').length +
              ' pending · ' +
              requests.filter((r) => r.status === 'Returned').length +
              ' returned'
            : tasks.length + ' open reviews and follow-ups'}
        </p>
      </div>
      <ArrowRight
        className="ml-auto"
        size={16}
      />
    </Link>
  )
}

export function OverviewPage() {
  const b = useWidgets()
  const { options, layout, enabled } = b
  const branch = useWorkspace((s) => s.branch)
  const [arrange, edit] = useState(false)
  const [expanded, expand] = useState(false)
  const [report, show] = useState<ReportView>()
  const root = useRef<HTMLElement>(null)
  const full = enabled && options.dashboardFullscreen && expanded
  const editing = enabled && options.dashboardArrange && arrange
  const compare = enabled && options.dashboardCompare && layout.compare
  const drill = enabled && options.dashboardReports
  const history = period(branch.index, layout.months)
  const open = drill
    ? (index: number) => show({ kind: 'flow', branch: index })
    : undefined
  useEffect(() => {
    if (!full && !editing) return
    function escape(e: KeyboardEvent) {
      if (
        e.key !== 'Escape' ||
        e.defaultPrevented ||
        root.current?.closest('[hidden]') ||
        document.querySelector('[role=dialog],[role=menu],[role=listbox]')
      )
        return
      if (editing) edit(false)
      else expand(false)
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [full, editing])
  const content: Record<Widget, ReactNode> = {
    Portfolio: (
      <Portfolio
        builder={b}
        open={drill ? show : undefined}
      />
    ),
    'Cash flow': (
      <CashFlow
        builder={b}
        open={
          drill
            ? (month) => show({ kind: 'flow', branch: branch.index, month })
            : undefined
        }
      />
    ),
    'Loan status': (
      <StatusChart
        open={
          drill && options.dashboardCharts
            ? (label) =>
                show({
                  kind: 'loans',
                  metric: (label === 'Pending'
                    ? 'Pending approval'
                    : label + ' loans') as Metric,
                })
            : undefined
        }
      />
    ),
    'Recent loans': <RecentLoans />,
    'Task inbox': <Queue />,
    'Approval queue': <Queue approval />,
    Targets: (
      <Goals
        layout={layout}
        open={open}
      />
    ),
    'Branch comparison': (
      <Branches
        layout={layout}
        open={open}
      />
    ),
  }
  return (
    <main
      className="overview"
      data-full={full}
      ref={root}
    >
      <div className="overview-heading">
        <div>
          <h1>{layout.name}</h1>
          <p>{branch.name} Branch · Sample data</p>
        </div>
        <div className="db-tools">
          {enabled && options.dashboardArrange && (
            <Button
              size="sm"
              variant={editing ? 'primary' : 'outline'}
              aria-pressed={editing}
              onClick={() => edit(!editing)}
            >
              {editing ? (
                <>
                  <Check size={15} />
                  Finish arranging
                </>
              ) : (
                <>
                  <Move size={15} />
                  Arrange
                </>
              )}
            </Button>
          )}
          {enabled && <Customize builder={b} />}
          {enabled && options.dashboardFullscreen && (
            <Button
              size="sm"
              variant="outline"
              title={full ? 'Exit fullscreen' : 'Fullscreen'}
              aria-label={full ? 'Exit fullscreen dashboard' : 'Fullscreen dashboard'}
              onClick={() => expand(!full)}
            >
              {full ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </Button>
          )}
          <Link
            className="new-loan"
            to="/loans/new"
            onClick={() => expand(false)}
          >
            <Plus size={16} />
            New gold loan
          </Link>
        </div>
      </div>
      <div className="db-toolbar">
        {enabled && options.dashboardLayouts && <Layouts builder={b} />}
        <div className="db-tools">
          <span className="db-date">
            <CalendarDays size={14} />
            {history.label}
          </span>
          <select
            aria-label="Cash flow period"
            className="period-select"
            value={layout.months}
            onChange={(e) => b.patch({ months: Number(e.target.value) })}
          >
            {periods.map((months) => (
              <option
                key={months}
                value={months}
              >
                Last {months} months
              </option>
            ))}
          </select>
          {enabled && options.dashboardCompare && (
            <label className="db-compare">
              <input
                type="checkbox"
                checked={compare}
                onChange={() => b.patch({ compare: !layout.compare })}
              />
              Compare previous
            </label>
          )}
        </div>
      </div>
      {editing && (
        <p className="db-tip">
          Drag a widget by its heading or use the arrows. Drag the bottom corner to
          resize. Widths adapt to small screens. Changes save automatically.
        </p>
      )}
      <Canvas
        builder={b}
        content={content}
        editing={editing}
      />
      {drill && report && (
        <Report
          layout={layout}
          view={report}
          close={() => show(undefined)}
          compare={compare}
          targets={options.dashboardTargets && b.items.includes('Targets')}
        />
      )}
    </main>
  )
}
