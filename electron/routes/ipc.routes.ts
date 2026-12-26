import { ipcMain } from 'electron'
import { printController } from '../controllers/print.controller.ts'
import { compose } from '../middleware/compose.ts'
import {
  requireTrustedSender,
  returnErrors,
  showErrors,
} from '../middleware/ipc.middleware.ts'
import type { IpcHandler } from '../types/index.ts'

export function registerIpcRoutes() {
  ipcMain.handle(
    'printers',
    compose<IpcHandler>(printController.printers, returnErrors, requireTrustedSender),
  )
  ipcMain.handle(
    'print-document',
    compose<IpcHandler>(
      printController.printDocument,
      returnErrors,
      requireTrustedSender,
    ),
  )
  ipcMain.handle(
    'print',
    compose<IpcHandler>(
      printController.print,
      showErrors('Could not print the document'),
      requireTrustedSender,
    ),
  )
}
