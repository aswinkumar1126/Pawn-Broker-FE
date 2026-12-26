import type { IpcMainInvokeEvent, Rectangle } from 'electron'

export type Settings = {
  // Unset means the system print window opens each time.
  printer?: string
  bounds?: Rectangle
  maximized?: boolean
}

export type PrintJob = { html: string; title: string }

export type DocumentJob = {
  title: string
  printer: string
  copies: number
  // Paper size in millimetres.
  width: number
  height: number
  // One PNG data URL per sheet.
  sheets: string[]
}

export type RequestHandler = (request: Request) => Response | Promise<Response>
export type RequestMiddleware = (next: RequestHandler) => RequestHandler

export type IpcHandler = (event: IpcMainInvokeEvent, ...args: unknown[]) => unknown
export type IpcMiddleware = (next: IpcHandler) => IpcHandler
