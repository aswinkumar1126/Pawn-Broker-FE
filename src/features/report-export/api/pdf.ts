import { companyDetails } from '@/app/company'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import type { Report } from '../types'
import { layout, lineText } from '../content/layout'

function color(hex: string) {
  const channel = (start: number) => parseInt(hex.slice(start, start + 2), 16) / 255
  return rgb(channel(1), channel(3), channel(5))
}

export async function pdf(report: Report) {
  const doc = await PDFDocument.create()
  doc.setTitle(report.title)
  doc.setAuthor(companyDetails.name)
  const regular = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const supported = new Set(regular.getCharacterSet())
  const { pages, width, height, margin, sizes } = layout(report)
  for (const lines of pages) {
    const page = doc.addPage([width, height])
    for (const line of lines) {
      const font = line.bold ? bold : regular
      let left = margin
      const y = height - line.top - line.height
      const footer = line.kind === 'footer'
      const full = width - 2 * margin
      const widths = footer
        ? [full / 3, full / 3, full / 3]
        : line.merged
          ? [full]
          : sizes
      for (const [i, w] of widths.entries()) {
        page.drawRectangle({
          x: left,
          y,
          width: w,
          height: line.height,
          color: color(line.fills?.[i] ?? line.fill),
          borderWidth: line.border ? 0.5 : 0,
          borderColor: color('#bac6d2'),
        })
        const value = lineText(report, line, i).replace(/[\u202f\u00a0]/g, ' ')
        const right = footer ? i === 2 : !line.merged && !!report.columns[i].format
        const center = footer && i === 1
        const available = Math.max(1, w - 10)
        // Browser font fallback keeps titles and names outside WinAnsi visible.
        if ([...value].some((char) => !supported.has(char.codePointAt(0)!))) {
          const canvas = document.createElement('canvas')
          const ctx = canvas.getContext('2d')!
          canvas.width = Math.round(available * 4)
          canvas.height = line.height * 4
          ctx.scale(4, 4)
          ctx.font = (line.bold ? 'bold ' : '') + line.size + 'px Arial, sans-serif'
          ctx.textBaseline = 'middle'
          ctx.fillStyle = line.color
          ctx.fillText(value, 0, line.height / 2, available)
          const image = await doc.embedPng(canvas.toDataURL())
          page.drawImage(image, { x: left + 5, y, width: available, height: line.height })
        } else {
          const natural = font.widthOfTextAtSize(value, line.size)
          const size = natural > available ? (line.size * available) / natural : line.size
          const textWidth = font.widthOfTextAtSize(value, size)
          const x = center
            ? left + (w - textWidth) / 2
            : right
              ? left + w - 5 - textWidth
              : left + 5
          page.drawText(value, {
            x,
            y: y + line.height / 2 - size * 0.34,
            font,
            size,
            color: color(line.color),
          })
        }
        left += w
      }
    }
  }
  return new Blob([new Uint8Array(await doc.save())], { type: 'application/pdf' })
}
