import { companyDetails } from '@/app/company'
import { pointsPerMm } from '../constants/paper'
import type { Layout } from '../types'

export async function documentPdf(
  canvases: HTMLCanvasElement[],
  layout: Layout,
  title: string,
) {
  const { PDFDocument } = await import('pdf-lib')
  const doc = await PDFDocument.create()
  doc.setAuthor(companyDetails.name)
  doc.setTitle(title)
  const width = layout.width * pointsPerMm,
    height = layout.height * pointsPerMm
  for (const canvas of canvases) {
    const page = doc.addPage([width, height])
    const image = await doc.embedPng(canvas.toDataURL())
    page.drawImage(image, { x: 0, y: 0, width, height })
  }
  return doc
}
