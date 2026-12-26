export type DesktopPrintJob = {
  title: string
  printer: string
  copies: number
  // Paper size in millimetres.
  width: number
  height: number
  // One PNG data URL per sheet.
  sheets: string[]
}

type Result<T> = { ok: true; value: T } | { ok: false; message: string }

// Provided by electron/preload/index.cts.
type DesktopBridge = {
  printers: () => Promise<Result<string[]>>
  printDocument: (job: DesktopPrintJob) => Promise<Result<void>>
}

declare global {
  interface Window {
    desktop?: DesktopBridge
  }
}

async function call<T>(action: (bridge: DesktopBridge) => Promise<Result<T>>) {
  if (!window.desktop) throw new Error('Direct printing needs the desktop app.')
  const result = await action(window.desktop)
  if (!result.ok) throw new Error(result.message)
  return result.value
}

export const desktop = {
  printers: () => call((bridge) => bridge.printers()),
  printDocument: (job: DesktopPrintJob) => call((bridge) => bridge.printDocument(job)),
}
