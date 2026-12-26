import { useState, Activity, lazy, Suspense, useLayoutEffect } from 'react'
import { Outlet, useLocation } from '@tanstack/react-router'
import { useWorkspace } from '@/app/workspace'
import { pages } from '../content/pages'
import { TabContext } from '../hooks/tab-context'
import { useTabs } from '../hooks/use-tabs'
import { useTabId } from '../hooks/use-navigation'
import { titleOf, isPage, recordFor, customerFor } from '../content/tabs'

const RecordTab = lazy(() => import('./RecordTab'))
const CustomerTab = lazy(async () => ({
  default: (await import('@/features/customers/pages/profile/ProfilePage')).ProfilePage,
}))
export function TabPages() {
  const id = useTabId()
  const branch = useWorkspace((s) => s.branch)
  const path = useLocation({ select: (l) => l.pathname })
  const [width, resize] = useState(50)
  const { mounted, enabled, visit, split } = useTabs()
  useLayoutEffect(() => {
    if (isPage(path)) visit(id)
  }, [id, path, branch, visit, enabled])
  if (!isPage(path)) return <Outlet />
  // Restored tabs load on first selection. Activity pauses subscriptions on inactive pages.
  const visible = enabled ? mounted.filter((key) => key !== id) : []
  const second =
    enabled && split && split !== id && visible.includes(split) ? split : undefined
  return (
    <>
      {second && (
        <div className="pane-tools">
          <strong>{titleOf(id)}</strong>
          <input
            type="range"
            min="32"
            max="68"
            value={width}
            aria-label="Pane width"
            onChange={(e) => {
              resize(Number(e.target.value))
              e.target
                .closest<HTMLElement>('.workspace-content')
                ?.style.setProperty('--pane-width', e.target.value + '%')
            }}
          />
          <strong>{titleOf(second)}</strong>
        </div>
      )}
      {[...visible, id].map((key) => {
        const Page = isPage(key) ? pages[key] : null
        const loan = recordFor(key, branch)
        const holder = customerFor(key, branch)
        const content = (
          <TabContext.Provider value={key}>
            <Suspense
              fallback={
                <div
                  role="status"
                  className="p-4 text-sm text-muted-foreground"
                >
                  Loading workspace…
                </div>
              }
            >
              {Page ? (
                <Page />
              ) : loan ? (
                <RecordTab loan={loan} />
              ) : holder ? (
                <CustomerTab loan={holder} />
              ) : null}
            </Suspense>
          </TabContext.Provider>
        )
        // Keep the live grid instance so column filters, pagination and selection survive switching.
        const gridPage =
          key === '/' ||
          key === '/ledger' ||
          key === '/customers' ||
          key === '/components' ||
          key.startsWith('/masters/') ||
          (key.startsWith('/loans') && key !== '/loans/new')
        const identity = branch.costId + key
        const visiblePane = key === id || key === second
        const pane =
          second && visiblePane ? (key === id ? 'pane-active' : 'pane-side') : ''
        if (gridPage)
          return (
            <div
              key={identity}
              className={'workspace-grid-page ' + pane}
              hidden={!visiblePane}
            >
              {content}
            </div>
          )
        return (
          <Activity
            key={identity}
            mode={visiblePane ? 'visible' : 'hidden'}
          >
            <div className={pane || 'contents'}>{content}</div>
          </Activity>
        )
      })}
    </>
  )
}
