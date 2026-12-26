import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { Toaster } from 'sonner'

import { lazy, Suspense } from 'react'
import { LoginPage } from './features/auth/pages/login/LoginPage'
import { useSession } from './features/auth/pages/login/hooks/use-session'
const Portal = lazy(async () => {
  const { router } = await import('./app/router')
  return { default: () => <RouterProvider router={router} /> }
})
import { useTheme } from './theme/use-theme'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1 }, mutations: { retry: false } },
})

export function App() {
  const session = useSession((s) => s.session)
  const dark = useTheme((state) => state.dark)
  return (
    <QueryClientProvider client={queryClient}>
      {session ? (
        <Suspense
          fallback={
            <p
              role="status"
              className="p-6 text-sm"
            >
              Opening workspace...
            </p>
          }
        >
          <Portal key={session.key} />
        </Suspense>
      ) : (
        <LoginPage />
      )}
      <Toaster
        richColors
        theme={dark ? 'dark' : 'light'}
      />
    </QueryClientProvider>
  )
}
