import { BrowserWindow, dialog, screen, shell } from 'electron'
import { appConfig } from '../config/app.config.ts'
import { settingsService } from '../services/settings.service.ts'

function savedBounds() {
  const { bounds } = settingsService.read()
  if (!bounds) return {}
  // Ignore a position on a monitor that is no longer connected.
  const area = screen.getDisplayMatching(bounds).workArea
  const visible =
    bounds.x < area.x + area.width &&
    bounds.x + bounds.width > area.x &&
    bounds.y < area.y + area.height &&
    bounds.y + bounds.height > area.y
  return visible ? bounds : { width: bounds.width, height: bounds.height }
}

export function createMainWindow() {
  const window = new BrowserWindow({
    ...appConfig.window,
    ...savedBounds(),
    show: false,
    title: appConfig.title,
    webPreferences: {
      preload: appConfig.paths.preload,
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      // The preload also has to run in react-to-print's temporary frame.
      nodeIntegrationInSubFrames: true,
    },
  })
  if (settingsService.read().maximized) window.maximize()

  window.once('ready-to-show', () => window.show())
  window.on('close', () =>
    settingsService.save({
      bounds: window.getNormalBounds(),
      maximized: window.isMaximized(),
    }),
  )
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) void shell.openExternal(url)
    return { action: 'deny' }
  })
  window.webContents.on('will-navigate', (event) => {
    if (!event.url.startsWith(appConfig.origin + '/')) event.preventDefault()
  })
  // Electron shows no message of its own when a screen has unsaved edits. Without this
  // the window would simply refuse to close.
  window.webContents.on('will-prevent-unload', (event) => {
    const leave = dialog.showMessageBoxSync(window, {
      type: 'question',
      message: 'Leave without saving?',
      detail: 'Your unsaved edits will be lost.',
      buttons: ['Stay', 'Leave'],
      defaultId: 0,
      cancelId: 0,
    })
    if (leave) event.preventDefault()
  })
  void window.loadURL(appConfig.origin + '/')
  return window
}
