import { app, Menu, type BrowserWindow, type MenuItemConstructorOptions } from 'electron'
import { printerService } from '../services/printer.service.ts'

async function printingMenu(window: BrowserWindow): Promise<MenuItemConstructorOptions> {
  const printers = await printerService.list(window.webContents)
  const selected = printerService.selected()

  function choice(label: string, name?: string): MenuItemConstructorOptions {
    return {
      label,
      type: 'radio',
      checked: name === selected,
      click: () => printerService.select(name),
    }
  }

  const missing = selected && !printers.some(({ name }) => name === selected)
  return {
    label: 'Printing',
    submenu: [
      choice('Ask every time'),
      { type: 'separator' },
      ...printers.map(({ name, displayName }) =>
        choice(`Print directly to ${displayName || name}`, name),
      ),
      ...(missing ? [choice(`${selected} (not found)`, selected)] : []),
      { type: 'separator' },
      { label: 'Refresh printer list', click: () => void buildAppMenu(window) },
    ],
  }
}

export async function buildAppMenu(window: BrowserWindow) {
  const template: MenuItemConstructorOptions[] = [
    { label: 'File', submenu: [{ role: 'quit', label: 'Exit' }] },
    { role: 'editMenu' },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
        ...(app.isPackaged ? [] : [{ role: 'toggleDevTools' } as const]),
      ],
    },
    await printingMenu(window),
  ]
  Menu.setApplicationMenu(Menu.buildFromTemplate(template))
}
