import { useTheme } from '@/theme/use-theme'
import { companyDetails } from '@/app/company'
import { Bookmarks, ProductSwitcher } from './WorkspaceTools'
import { useApprovals } from '@/features/approvals/pages/desk/hooks/use-approvals'
import { useActivity } from '@/app/activity'
import { useRef, useState } from 'react'
import { Link, useLocation } from '@tanstack/react-router'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Keyboard,
  X,
  Building2,
} from 'lucide-react'
import { Brand } from '@/components/ui/brand'
import { useWorkspace } from '@/app/workspace'
import {
  destinations,
  sections,
  subpages,
  parentPage,
  pageIcons,
  type Destination,
  type Section,
} from './navigation'

function ReviewCount() {
  const count = useApprovals(
    (s) => s.book.requests.filter((r) => r.status === 'Pending').length,
  )
  return <small aria-hidden="true">{count}</small>
}
function NavigationItem({
  section,
  compact,
  close,
}: {
  section: Section
  compact: boolean
  close: () => void
}) {
  const path = useLocation({ select: (location) => location.pathname })
  const { name, icon: Icon, paths } = section
  const active = paths.some((item) => item === path)
  const [expanded, setExpanded] = useState(active || name === 'Gold loans')
  const toggle = useWorkspace((state) => state.toggleSidebar)
  const loans = useWorkspace((state) => state.branch.loans)
  const done = useActivity((state) => state.done)
  const alerts = useWorkspace((state) => state.branch.alerts)
  const label = compact ? name : undefined
  const [collapsed, setCollapsed] = useState<Destination[]>([])

  function link(to: Destination): React.ReactNode {
    const children = subpages[to]
    const visible = !collapsed.includes(to)
    const ItemIcon = pageIcons[to] ?? Icon
    const count =
      to === '/loans/overdue' ? 'Overdue' : to === '/loans/pending' ? 'Pending' : null
    const entry = (
      <Link
        key={to}
        to={to}
        onClick={close}
        aria-label={label}
        activeOptions={{ exact: true }}
        className="nav-item"
      >
        <ItemIcon aria-hidden="true" />
        <span>{destinations[to]}</span>
        {to === '/tasks' && !compact && (
          <small>{alerts.filter((loan) => !done.includes(loan.reference)).length}</small>
        )}
        {to === '/approvals' && !compact && <ReviewCount />}
        {to !== '/tasks' && to !== '/approvals' && !count && !children && (
          <ArrowUpRight className="nav-follow" />
        )}
        {count && <small>{loans.filter((loan) => loan.status === count).length}</small>}
      </Link>
    )
    if (!children) return entry
    return (
      <div
        className="nav-branch"
        key={to}
      >
        <div
          className="nav-branch-heading"
          data-ancestor={parentPage(path) === to}
        >
          {entry}
          <button
            className="nav-disclosure"
            aria-expanded={visible}
            aria-label={destinations[to] + ' subpages'}
            onClick={() =>
              setCollapsed((current) =>
                visible ? [...current, to] : current.filter((item) => item !== to),
              )
            }
          >
            <ChevronDown size={14} />
          </button>
        </div>
        {visible && <div className="nav-children">{children.map(link)}</div>}
      </div>
    )
  }
  if (paths.length === 1) return link(paths[0])
  return (
    <div>
      <button
        className="nav-item"
        aria-label={label}
        data-current={active}
        aria-expanded={!compact && expanded}
        onClick={() => {
          if (compact) toggle()
          setExpanded(compact || !expanded)
        }}
      >
        <Icon />
        <span>{name}</span>
        <ChevronDown className="nav-chevron" />
      </button>
      {expanded && !compact && (
        <div className="nav-children">
          {paths.filter((to) => !parentPage(to)).map(link)}
        </div>
      )}
    </div>
  )
}

export function Sidebar({ mobile = false }: { mobile?: boolean }) {
  const sidebarMode = useTheme((state) => state.options.sidebarMode)
  const compact = sidebarMode !== 'Expanded'
  const { open, toggleSidebar, branch, panel } = useWorkspace()
  const [hovered, setHovered] = useState(false)
  const [keyboardFocus, setKeyboardFocus] = useState(false)
  const rail = compact && !mobile
  const preview = rail && sidebarMode === 'Hover expand' && (hovered || keyboardFocus)
  const small = rail && !preview
  const edgeButton = useRef<HTMLButtonElement>(null)

  function dismissPreview() {
    setHovered(false)
    setKeyboardFocus(false)
  }

  const path = useLocation({ select: (location) => location.pathname })
  function close() {
    if (mobile) open(null)
  }
  return (
    <div
      className="workspace-nav"
      data-compact={small}
      data-preview={preview}
      onPointerEnter={(event) => {
        if (rail && event.pointerType === 'mouse') setHovered(true)
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => {
        if (rail && event.target.matches(':focus-visible')) setKeyboardFocus(true)
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocus(false)
      }}
      onKeyDown={(event) => {
        if (preview && event.key === 'Escape') {
          edgeButton.current?.focus()
          dismissPreview()
        }
      }}
    >
      <div className="nav-brand">
        <Link
          to="/"
          aria-label={companyDetails.name + ' home'}
          onClick={close}
        >
          <Brand />
        </Link>
        {!mobile && (
          <button
            ref={edgeButton}
            className="nav-edge"
            aria-label={rail ? 'Pin sidebar open' : 'Use compact sidebar'}
            title={rail ? 'Pin sidebar open (Alt+B)' : 'Use compact sidebar (Alt+B)'}
            onClick={() => {
              dismissPreview()
              toggleSidebar()
            }}
          >
            {rail ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        )}
        {mobile && (
          <button
            aria-label="Close navigation"
            onClick={close}
          >
            <X size={20} />
          </button>
        )}
      </div>
      <nav aria-label="Main navigation">
        {!small && (
          <ProductSwitcher
            path={path}
            close={close}
          />
        )}
        {sections
          .filter((section) => {
            if (section.name === 'Transaction ledger') return path === '/ledger'
            if (
              !mobile &&
              (path === '/appearance' || path === '/printers' || path === '/components')
            )
              return [
                'Dashboard',
                'Organization',
                'Lending masters',
                'Settings',
              ].includes(section.name)
            if (path === '/ledger')
              return ['Dashboard', 'Task inbox', 'Approval desk', 'Settings'].includes(
                section.name,
              )
            return true
          })
          .map((section, index) => (
            <div
              key={section.name}
              className={section.name === 'Settings' ? 'nav-preferences' : undefined}
            >
              {(index === 0 || section.name === 'Settings') && (
                <div className="nav-category">
                  {index === 0 ? 'Workspace' : 'Preferences'}
                </div>
              )}
              <NavigationItem
                key={section.paths.some((item) => item === path) ? path : section.name}
                section={section}
                compact={small}
                close={close}
              />
            </div>
          ))}
        {!small && (mobile || panel !== 'navigation') && (
          <Bookmarks
            path={path as Destination}
            close={close}
          />
        )}
      </nav>
      <div className="nav-bottom">
        <button
          className="nav-item"
          aria-label="Keyboard shortcuts"
          title="Keyboard shortcuts"
          onClick={() => open('shortcuts')}
        >
          <Keyboard />
          <span>Keyboard shortcuts</span>
          <kbd>?</kbd>
        </button>
        <div
          className="demo-label"
          title={branch.name + ' Branch · Demo workspace'}
        >
          <Building2 size={18} />
          <span>
            <strong>{branch.name} Branch</strong>
            Demo workspace
          </span>
        </div>
      </div>
    </div>
  )
}
