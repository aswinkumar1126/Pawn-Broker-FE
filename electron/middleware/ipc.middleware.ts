import { BrowserWindow, dialog } from 'electron'
import { appConfig } from '../config/app.config.ts'
import type { IpcMiddleware } from '../types/index.ts'

// Only the app's own screens may call the desktop side.
export const requireTrustedSender: IpcMiddleware =
  (next) =>
  (event, ...args) => {
    if (!event.sender.getURL().startsWith(appConfig.origin + '/')) {
      throw new Error('Request refused.')
    }
    return next(event, ...args)
  }

// For calls that show their own message in the screen.
export const returnErrors: IpcMiddleware =
  (next) =>
  async (event, ...args) => {
    try {
      return { ok: true, value: await next(event, ...args) }
    } catch (error) {
      return {
        ok: false,
        message: error instanceof Error ? error.message : String(error),
      }
    }
  }

export const showErrors =
  (message: string): IpcMiddleware =>
  (next) =>
  async (event, ...args) => {
    try {
      return await next(event, ...args)
    } catch (error) {
      const options = {
        type: 'error' as const,
        message,
        detail: error instanceof Error ? error.message : String(error),
      }
      const window = BrowserWindow.fromWebContents(event.sender)
      await (window
        ? dialog.showMessageBox(window, options)
        : dialog.showMessageBox(options))
    }
  }
