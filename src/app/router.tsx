import { pages } from '@/features/workspace/content/pages'
import { createRootRoute, createRoute, createRouter, Link } from '@tanstack/react-router'
import { NuqsAdapter } from 'nuqs/adapters/tanstack-router'
import { AppShell } from '@/components/app-shell/AppShell'
import type { Destination } from '@/components/app-shell/navigation'

const root = createRootRoute({
  component: () => (
    <NuqsAdapter>
      <AppShell />
    </NuqsAdapter>
  ),
  notFoundComponent: () => (
    <main>
      <h1>Page unavailable</h1>
      <Link to="/">Return to dashboard</Link>
    </main>
  ),
})

const routes = (Object.keys(pages) as Destination[]).map((path) =>
  createRoute({ getParentRoute: () => root, path, component: pages[path] }),
)

export const router = createRouter({
  routeTree: root.addChildren(routes),
  scrollRestoration: true,
  getScrollRestorationKey: (location) => location.pathname + location.hash,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
