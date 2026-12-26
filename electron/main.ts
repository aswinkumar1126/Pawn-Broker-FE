import { app, dialog, session, type BrowserWindow } from 'electron'
import { allowedPermissions } from './config/security.config.ts'
import { buildAppMenu } from './menus/app.menu.ts'
import { registerIpcRoutes } from './routes/ipc.routes.ts'
import { registerProtocolRoutes, registerScheme } from './routes/protocol.routes.ts'
import { screenService } from './services/screen.service.ts'
import { createMainWindow } from './windows/main.window.ts'

let window: BrowserWindow | undefined

function start() {
  if (!screenService.isBuilt()) {
    dialog.showErrorBox('Screens are missing', 'Run "npm run build", then start again.')
    app.quit()
    return
  }
  session.defaultSession.setPermissionRequestHandler((_contents, permission, done) =>
    done(allowedPermissions.includes(permission)),
  )
  registerProtocolRoutes()
  registerIpcRoutes()
  window = createMainWindow()
  window.on('closed', () => (window = undefined))
  void buildAppMenu(window)
}

registerScheme()

if (app.requestSingleInstanceLock()) {
  app.on('second-instance', () => {
    if (window?.isMinimized()) window.restore()
    window?.focus()
  })
  app.on('window-all-closed', () => app.quit())
  void app.whenReady().then(start)
} else {
  app.quit()
}
