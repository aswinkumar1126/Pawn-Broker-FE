import { desktop } from '@/app/desktop'
import type { Profile } from '../types'

export async function printers() {
  const names = await desktop.printers()
  if (!names.length) throw new Error('No printers found on this computer.')
  return names
}

export async function send(
  profile: Profile,
  title: string,
  canvases: HTMLCanvasElement[],
) {
  if (!profile.active || !profile.printer) throw new Error('Select an active printer.')
  const { width, height } = profile.layout
  await desktop.printDocument({
    title,
    printer: profile.printer,
    copies: profile.copies,
    width,
    height,
    sheets: canvases.map((canvas) => canvas.toDataURL()),
  })
}
