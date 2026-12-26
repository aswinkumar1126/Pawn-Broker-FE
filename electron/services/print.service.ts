import type { WebContentsPrintOptions } from 'electron'
import { randomUUID } from 'node:crypto'
import { appConfig } from '../config/app.config.ts'
import type { DocumentJob } from '../types/index.ts'
import { createPrintWindow } from '../windows/print.window.ts'
import { paperService } from './paper.service.ts'

const pages = new Map<string, string>()

const ready = `Promise.all([
  document.fonts.ready,
  ...[...document.images].map((image) => image.decode().catch(() => {})),
]).then(() => {})`

const escapeHtml = (text: string) =>
  text.replace(/[&<>]/g, (character) => `&#${character.charCodeAt(0)};`)

async function printHtml(html: string, options: WebContentsPrintOptions) {
  const id = randomUUID()
  pages.set(id, html)
  const window = createPrintWindow()
  try {
    await window.loadURL(appConfig.origin + appConfig.printPath + id)
    await window.webContents.executeJavaScript(ready)
    const paper = await paperService.read(window.webContents)
    const problem = await new Promise<string>((done) => {
      window.webContents.print(
        { printBackground: true, ...paper, ...options },
        (success, reason) => done(success ? '' : reason),
      )
    })
    if (problem && !/cancel/i.test(problem)) throw new Error(problem)
  } finally {
    pages.delete(id)
    window.destroy()
  }
}

export const printService = {
  page: (id: string) => pages.get(id),
  // Without a printer the system print window opens.
  print: (html: string, printer?: string) =>
    printHtml(html, printer ? { silent: true, deviceName: printer } : { silent: false }),
  // Prints finished sheets at their exact paper size.
  printDocument({ title, sheets, width, height, copies, printer }: DocumentJob) {
    const size = `width:${width}mm;height:${height}mm`
    const html = `<!doctype html><title>${escapeHtml(title)}</title><style>
      @page { size: ${width}mm ${height}mm; margin: 0 }
      body { margin: 0 }
      img { display: block; ${size}; break-inside: avoid }
      img:not(:last-child) { break-after: page }
    </style>${sheets.map((sheet) => `<img src="${sheet}">`).join('')}`
    return printHtml(html, {
      silent: true,
      deviceName: printer,
      copies,
    })
  },
}
