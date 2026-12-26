import {
  useDisplaySettings,
  togglePrivacy,
} from '@/features/settings/pages/appearance/hooks/use-display'
import { useTheme } from '@/theme/use-theme'
import { companyDetails } from '@/app/company'
import { useTabId } from '@/features/workspace/hooks/use-navigation'
import { isPage, titleOf } from '@/features/workspace/content/tabs'
import { TabPages } from '@/features/workspace/components/TabPages'
import { ApprovalReminders } from '@/features/approvals/pages/desk/hooks/use-reminders'
import { ToolDock } from '@/features/productivity/components/ToolDock'
import { PersonalBar } from '@/features/personal/components/PersonalBar'
import { PageGuide } from '@/features/guidance/components/PageGuide'
import { WorkspaceTabs } from '@/features/workspace/components/WorkspaceTabs'
import { useTabs } from '@/features/workspace/hooks/use-tabs'
import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { ChevronRight, House } from 'lucide-react'
import { useEffect, lazy, Suspense } from 'react'
import { useWorkspace } from '@/app/workspace'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

import { destinations, sections, parentPage, type Destination } from './navigation'
import './shell.css'

const Panels = lazy(async () => ({ default: (await import('./Panels')).Panels }))

function useShortcuts() {
  const navigate = useNavigate()
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.isComposing) return
      const { open, toggleSidebar } = useWorkspace.getState()
      if (document.querySelector('[role="dialog"],[role="menu"],[role="listbox"]')) return
      const key = event.key.toLowerCase()
      if ((event.ctrlKey || event.metaKey) && !event.shiftKey && key === 'k') {
        event.preventDefault()
        open('search')
        return
      }
      if (event.ctrlKey || event.metaKey || (event.altKey && event.shiftKey)) return
      if (
        event.target instanceof HTMLElement &&
        event.target.closest('input,textarea,select,[contenteditable=true]')
      )
        return
      if (key === '?') {
        open('shortcuts')
        return
      }
      if (!event.altKey) return
      const actions: Record<string, () => void> = {
        n: () => navigate({ to: '/loans/new' }),
        l: () => navigate({ to: '/loans' }),
        c: () => navigate({ to: '/customers' }),
        b: () =>
          window.matchMedia('(max-width: 960px)').matches
            ? open('navigation')
            : toggleSidebar(),
        t: () => open('theme'),
        p: togglePrivacy,
      }
      if (actions[key]) {
        event.preventDefault()
        actions[key]()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])
}

function Breadcrumbs() {
  const path = useLocation({ select: (l) => l.pathname }) as Destination
  const section = sections.find((item) => item.paths.includes(path))
  const id = useTabId()
  const parent = isPage(id)
    ? parentPage(path)
    : path === '/customers'
      ? '/customers'
      : '/loans'
  const title = isPage(id) ? (destinations[path] ?? 'Page unavailable') : titleOf(id)
  return (
    <nav
      className="trail"
      aria-label="Breadcrumb"
    >
      <title>{`${companyDetails.name} | ${title}`}</title>
      <Link
        to="/"
        aria-label="Home"
      >
        <House size={14} />
      </Link>
      <ChevronRight size={13} />
      {section && section.paths.length > 1 && (
        <>
          {parent ? (
            <span>{section.name}</span>
          ) : (
            <Link to={section.name === 'Settings' ? '/appearance' : '/loans'}>
              {section.name}
            </Link>
          )}
          <ChevronRight size={13} />
        </>
      )}
      {parent && (
        <>
          <Link to={parent}>{destinations[parent]}</Link>
          <ChevronRight size={13} />
        </>
      )}
      <span aria-current="page">{title}</span>
    </nav>
  )
}

export function AppShell() {
  const showPanel = useWorkspace((state) => state.panel !== null)
  const compact = useTheme((state) => state.options.sidebarMode !== 'Expanded')
  const privacy = useDisplaySettings((s) => s.settings.privacy)
  const focus = useTabs((s) => s.focus)
  useShortcuts()
  return (
    <div
      className="workspace"
      data-compact={compact}
      data-focus={focus}
    >
      <a
        href="#workspace-content"
        className="sr-only focus:not-sr-only"
      >
        Skip to content
      </a>
      <ApprovalReminders />
      <aside className="desktop-sidebar">
        <Sidebar />
      </aside>
      <div className="workspace-body">
        <Header />
        <WorkspaceTabs />
        <div
          className="workspace-content"
          id="workspace-content"
        >
          <div className="work-trail">
            <Breadcrumbs />
            <ToolDock />
          </div>
          <PersonalBar />
          {privacy && (
            <div className="privacy-banner mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-accent px-3 py-2 text-xs font-medium text-accent-foreground">
              <span>Privacy mode on</span>
              <button
                className="underline"
                onClick={togglePrivacy}
              >
                Turn off
              </button>
            </div>
          )}
          <PageGuide />
          <TabPages />
        </div>
      </div>
      {showPanel && (
        <Suspense fallback={null}>
          <Panels />
        </Suspense>
      )}
    </div>
  )
}
