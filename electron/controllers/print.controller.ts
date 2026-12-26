import type { IpcMainInvokeEvent } from 'electron'
import { appConfig } from '../config/app.config.ts'
import { printPolicy } from '../config/security.config.ts'
import { printerService } from '../services/printer.service.ts'
import { printService } from '../services/print.service.ts'
import type { DocumentJob, PrintJob } from '../types/index.ts'

const between = (value: unknown, min: number, max: number) =>
  typeof value === 'number' && value >= min && value <= max

function readDocument(value: unknown) {
  const job = (value ?? {}) as DocumentJob
  const valid =
    typeof job.title === 'string' &&
    typeof job.printer === 'string' &&
    Number.isInteger(job.copies) &&
    between(job.copies, 1, 100) &&
    between(job.width, 20, 420) &&
    between(job.height, 20, 420) &&
    Array.isArray(job.sheets) &&
    job.sheets.length > 0 &&
    job.sheets.every((sheet) => /^data:image\/png;base64,[a-z0-9+/=]+$/i.test(sheet))
  if (!valid) throw new Error('This document cannot be printed. Check its settings.')
  return job
}

export const printController = {
  // The document a print window loads.
  page(request: Request) {
    const id = new URL(request.url).pathname.slice(appConfig.printPath.length)
    const html = printService.page(id)
    if (html === undefined) return new Response(null, { status: 404 })
    return new Response(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy': printPolicy,
      },
    })
  },
  // Any Print button. Follows the choice in the Printing menu.
  async print(event: IpcMainInvokeEvent, job: unknown) {
    const { html } = (job ?? {}) as Partial<PrintJob>
    if (typeof html !== 'string') throw new Error('Nothing to print.')
    const printer = printerService.selected()
    if (printer) await printerService.requireAvailable(event.sender, printer)
    await printService.print(html, printer)
  },
  async printers(event: IpcMainInvokeEvent) {
    return (await printerService.list(event.sender)).map(({ name }) => name)
  },
  // Printer config. Goes to the printer saved for that document type.
  async printDocument(event: IpcMainInvokeEvent, value: unknown) {
    const job = readDocument(value)
    await printerService.requireAvailable(event.sender, job.printer)
    await printService.printDocument(job)
  },
}
