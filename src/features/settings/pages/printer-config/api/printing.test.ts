import { afterEach, expect, it, vi } from 'vitest'
import { starter } from '../content/templates'
import { printers, send } from './printing'

afterEach(() => vi.unstubAllGlobals())

const canvas = { toDataURL: () => 'data:image/png;base64,AA==' } as HTMLCanvasElement

it('sends every sheet to the selected printer with its paper and copy count', async () => {
  const printDocument = vi.fn(async () => ({ ok: true, value: undefined }))
  vi.stubGlobal('window', {
    desktop: {
      printDocument,
      printers: async () => ({ ok: true, value: ['Counter 1'] }),
    },
  })
  expect(await printers()).toEqual(['Counter 1'])
  const profile = { ...starter('Packet label'), printer: 'Counter 1', copies: 2 }
  await send(profile, 'Packet', [canvas, canvas])
  expect(printDocument).toHaveBeenCalledWith({
    title: 'Packet',
    printer: 'Counter 1',
    copies: 2,
    width: 60,
    height: 40,
    sheets: ['data:image/png;base64,AA==', 'data:image/png;base64,AA=='],
  })
  await expect(send({ ...profile, active: false }, 'Packet', [canvas])).rejects.toThrow(
    'active',
  )
  expect(printDocument).toHaveBeenCalledTimes(1)
})

it('reports a problem from the desktop side', async () => {
  vi.stubGlobal('window', {
    desktop: { printDocument: async () => ({ ok: false, message: 'Printer missing' }) },
  })
  const profile = { ...starter('Packet label'), printer: 'Other' }
  await expect(send(profile, 'Packet', [canvas])).rejects.toThrow('Printer missing')
})
