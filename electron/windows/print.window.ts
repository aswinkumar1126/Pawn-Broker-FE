import { BrowserWindow } from 'electron'

export function createPrintWindow() {
  return new BrowserWindow({
    show: false,
    webPreferences: { sandbox: true, contextIsolation: true },
  })
}
