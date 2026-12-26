import { useState } from 'react'
import {
  AlarmClock,
  BookOpen,
  CheckCheck,
  ChevronRight,
  Inbox,
  Search,
  Settings2,
  ShieldCheck,
} from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/input'
import { useWorkspace } from '@/app/workspace'
import { useDisplaySettings } from '@/features/settings/pages/appearance/hooks/use-display'
import { people, filters, hour } from './constants/options'
import { assigned, eligible, latest, overdue } from './content/workflow'
import { useApprovals } from './hooks/use-approvals'
import { useClock } from './hooks/use-reminders'
import type { Decision, Person, Request } from './types'
import { Review } from './components/Review'
import { Guide } from './components/Guide'
import { Rules } from './components/Rules'
import { DecisionDialog } from './components/DecisionDialog'
import './components/desk.css'

export function ApprovalDeskPage() {
  const branch = useWorkspace((s) => s.branch)
  const {
    person,
    book: { requests },
    focus,
  } = useApprovals()
  const { format, settings } = useDisplaySettings()
  const now = useClock((s) => s.now)
  const [filter, choose] = useState<(typeof filters)[number]>('Pending')
  const [query, search] = useState('')
  const [panel, open] = useState<'guide' | 'rules'>()
  const [decision, confirm] = useState<{ action: Decision; targets: Request[] }>()
  const [selected, select] = useState<string[]>([])
  const current = requests.find((r) => r.id === focus)
  function show(id?: string) {
    useApprovals.setState({ focus: id })
    if (id)
      requestAnimationFrame(() =>
        document.querySelector('.ap-review')?.scrollIntoView({ block: 'start' }),
      )
  }
  function matches(r: Request, tab: string) {
    if (tab === 'All') return true
    if (tab === 'For me') return assigned(r) === person
    if (tab === 'Overdue') return overdue(r, now)
    return r.status === tab
  }
  function change(tab: typeof filter) {
    choose(tab)
    select([])
    show()
    search('')
  }
  const visible = requests.filter(
    (r) =>
      matches(r, filter) &&
      [r.reference, r.kind, format.customer(latest(r).name)]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  )
  const available = visible.filter((r) => eligible(r, person))
  const targets = available.filter((r) => selected.includes(r.id))
  const metrics = [
    { filter: 'Pending', label: 'Awaiting checks', icon: Inbox },
    { filter: 'For me', label: 'Assigned to me', icon: ShieldCheck },
    { filter: 'Overdue', label: 'Needs attention', icon: AlarmClock },
    { filter: 'Approved', label: 'Fully approved', icon: CheckCheck },
  ] as const
  const close = () => open(undefined)
  return (
    <main className="approval-desk">
      <PageHeader
        title="Approval desk"
        description={
          branch.name +
          ' · Demo decisions stay in this session. No balances or loan records change.'
        }
        actions={
          <div className="ap-actions">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => open('guide')}
            >
              <BookOpen size={15} />
              How it works
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => open('rules')}
            >
              <Settings2 size={15} />
              Approval rules
            </Button>
          </div>
        }
      />
      <div className="ap-metrics">
        {metrics.map(({ label, filter: tab, icon: Icon }) => (
          <button
            key={tab}
            aria-pressed={filter === tab}
            onClick={() => change(tab)}
          >
            <span>
              <Icon size={17} />
            </span>
            <div>
              {label}
              <strong>{requests.filter((r) => matches(r, tab)).length}</strong>
            </div>
          </button>
        ))}
      </div>
      <div className="ap-header">
        <div>
          <h2>{people[person].role} workspace</h2>
          <p className="ap-help">
            {person === 'maker'
              ? 'Use Returned to correct requests. A different person must check your work.'
              : 'Open a request to compare details. You can decide only at your assigned level.'}
          </p>
        </div>
        <label>
          Demo profile
          <Select
            value={person}
            onChange={(e) => {
              useApprovals.setState({ person: e.target.value as Person })
              select([])
            }}
          >
            {Object.entries(people).map(([id, p]) => (
              <option
                key={id}
                value={id}
              >
                {p.name} · {p.role}
              </option>
            ))}
          </Select>
        </label>
      </div>
      <div
        className="ap-body"
        data-open={!!current}
      >
        <section className="ap-inbox">
          <div className="ap-tabs">
            {filters.map((tab) => (
              <button
                key={tab}
                onClick={() => change(tab)}
                aria-pressed={tab === filter}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="ap-search">
            <Search size={15} />
            <Input
              aria-label="Find requests"
              placeholder="Search customer, reference or request…"
              value={query}
              onChange={(e) => {
                search(e.target.value)
                select([])
              }}
            />
          </div>
          <div className="ap-bulk">
            <label>
              <input
                type="checkbox"
                disabled={!available.length}
                checked={!!available.length && available.length === targets.length}
                onChange={(e) =>
                  select(e.target.checked ? available.map((r) => r.id) : [])
                }
              />{' '}
              {targets.length ? targets.length + ' selected' : 'Select eligible'}
            </label>
            {targets.length ? (
              <Button
                size="sm"
                onClick={() => confirm({ action: 'Approve', targets })}
              >
                Approve selected
              </Button>
            ) : (
              <span>{visible.length} requests</span>
            )}
          </div>
          {visible.map((r) => {
            const who = assigned(r)
            const data = latest(r)
            const late = overdue(r, now)
            return (
              <div
                key={r.id}
                className="ap-row"
                data-selected={r === current}
              >
                <input
                  type="checkbox"
                  aria-label={'Select ' + r.reference}
                  checked={targets.includes(r)}
                  disabled={!eligible(r, person)}
                  onChange={(e) =>
                    select(
                      e.target.checked
                        ? [...selected, r.id]
                        : selected.filter((id) => id !== r.id),
                    )
                  }
                />
                <button
                  aria-label={'Review ' + r.reference}
                  onClick={() => show(r.id)}
                >
                  <div>
                    <strong>{format.customer(data.name)}</strong>
                    <small>
                      {r.reference} · {r.kind}
                    </small>
                    <small>
                      {who
                        ? 'Step ' +
                          (r.status === 'Returned'
                            ? '↩'
                            : r.step + 1 + ' of ' + r.route.length) +
                          ' · ' +
                          people[who].name
                        : r.status}
                    </small>
                  </div>
                  <div>
                    <strong>{format.money(data.amount)}</strong>
                    <span
                      className="ap-badge"
                      data-status={late ? 'Overdue' : r.status}
                    >
                      {r.status === 'Pending'
                        ? late
                          ? 'Overdue'
                          : 'Due in ' + Math.max(1, Math.ceil((r.due - now) / hour)) + 'h'
                        : r.status}
                    </span>
                  </div>
                  <ChevronRight size={14} />
                </button>
              </div>
            )
          })}
          {!visible.length && (
            <div className="p-8 text-center text-sm text-muted-foreground">
              No requests in this view.
              <Button
                size="sm"
                variant="ghost"
                onClick={() => change('All')}
              >
                Show all
              </Button>
            </div>
          )}
        </section>
        {current ? (
          <Review
            key={current.id + ':' + current.versions.length}
            item={current}
            close={() => show()}
            decide={(action) => confirm({ action, targets: [current] })}
          />
        ) : (
          <aside className="ap-start">
            <ShieldCheck size={28} />
            <h3>Start a review</h3>
            <p>
              Choose a request to see its approval path, compare versions and check the
              timeline.
            </p>
            {available.length > 0 && (
              <Button
                size="sm"
                onClick={() => show(available[0].id)}
              >
                Review next request
                <ChevronRight size={14} />
              </Button>
            )}
          </aside>
        )}
      </div>
      {panel === 'guide' && <Guide close={close} />}
      {panel === 'rules' && <Rules close={close} />}
      {decision && (
        <DecisionDialog
          {...decision}
          close={() => confirm(undefined)}
          done={() => {
            confirm(undefined)
            select([])
          }}
        />
      )}
      {settings.privacy && (
        <p className="ap-help">Privacy mode hides request details and comments.</p>
      )}
    </main>
  )
}
