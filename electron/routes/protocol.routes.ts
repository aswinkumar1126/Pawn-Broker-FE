import { protocol } from 'electron'
import { appConfig } from '../config/app.config.ts'
import { apiController } from '../controllers/api.controller.ts'
import { printController } from '../controllers/print.controller.ts'
import { screenController } from '../controllers/screen.controller.ts'
import { compose } from '../middleware/compose.ts'
import { handleRequestErrors, requireAppHost } from '../middleware/request.middleware.ts'

// Must run before the app is ready. A standard, secure origin gives the screens
// normal routing, saved preferences and camera access.
export function registerScheme() {
  protocol.registerSchemesAsPrivileged([
    {
      scheme: appConfig.scheme,
      privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true },
    },
  ])
}

function route(request: Request) {
  const { pathname } = new URL(request.url)
  if (pathname === '/api' || pathname.startsWith('/api/'))
    return apiController.forward(request)
  if (pathname.startsWith(appConfig.printPath)) return printController.page(request)
  return screenController.show(request)
}

export function registerProtocolRoutes() {
  protocol.handle(appConfig.scheme, compose(route, handleRequestErrors, requireAppHost))
}
