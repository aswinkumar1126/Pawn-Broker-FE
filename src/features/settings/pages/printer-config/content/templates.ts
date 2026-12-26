import { receiptRule } from './visibility'
import type { Layer, Layout, Kind, Profile } from '../types'

export function newLayer(type: Layer['type'], props: Partial<Layer> = {}): Layer {
  const dimensions = {
    Text: [34, 7],
    Field: [36, 7],
    Logo: [10, 10],
    Line: [40, 0.4],
    Box: [32, 10],
    'QR code': [20, 20],
    Barcode: [42, 10],
    'Dynamic table': [70, 18],
  }
  const [w, h] = dimensions[type]
  return {
    id: crypto.randomUUID(),
    type,
    x: 4,
    y: 4,
    w,
    h,
    text: type === 'Text' ? 'Your text' : '',
    field: 'Loan number',
    font: 'Arial',
    size: type === 'Dynamic table' ? 8 : 10,
    bold: false,
    align: 'left',
    locked: false,
    hidden: false,
    color: type === 'Box' ? '#e9edf0' : '#152337',
    ...props,
  }
}

function receipt(withTable = false): Layout {
  const rows: Layer['field'][] = [
    'Loan number',
    'Customer',
    'Packet',
    'Jewellery',
    'Purity',
    'Weight',
  ]
  if (withTable) rows.splice(3)
  const table = newLayer('Dynamic table', { x: 5, y: 46 })
  const weightId = crypto.randomUUID()
  const amountId = crypto.randomUUID()
  const rowIds = rows.map(() => crypto.randomUUID())
  const boxId = crypto.randomUUID()
  const belowWeight = { after: withTable ? table.id : rowIds[5], groupId: amountId }
  const belowAmount = { after: boxId }
  return {
    groups: [
      { id: weightId, name: 'Weight section', rule: receiptRule('Weight') },
      { id: amountId, name: 'Amount section', rule: receiptRule('Amount') },
    ],
    width: 80,
    height: withTable ? 140 : 120,
    layers: [
      newLayer('Logo', { x: 5, y: 5, w: 9, h: 9 }),
      newLayer('Field', {
        field: 'Company',
        x: 16,
        y: 4,
        w: 58,
        h: 7,
        size: 15,
        bold: true,
      }),
      newLayer('Field', { field: 'Branch', x: 16, y: 10, w: 58, h: 5, size: 8 }),
      newLayer('Line', { x: 5, y: 17, w: 70 }),
      withTable
        ? newLayer('Field', { field: 'Cost ID', x: 5, y: 19, w: 36, h: 6, bold: true })
        : newLayer('Text', {
            text: 'LOAN RECEIPT',
            x: 5,
            y: 19,
            w: 36,
            h: 6,
            bold: true,
          }),
      newLayer('Field', {
        field: 'Printed on',
        x: 42,
        y: 19,
        w: 33,
        h: 6,
        align: 'right',
        size: 9,
      }),
      ...rows.flatMap((field, index) => [
        newLayer('Text', {
          text: field,
          x: 5,
          y: 28 + index * 6,
          ...(index >= 4 ? { after: rowIds[index - 1], gap: 0, groupId: weightId } : {}),
          w: 26,
          h: 6,
          size: 9,
          color: '#475569',
        }),
        newLayer('Field', {
          field,
          id: rowIds[index],
          x: 31,
          y: 28 + index * 6,
          ...(index >= 4 ? { after: rowIds[index - 1], gap: 0, groupId: weightId } : {}),
          w: 44,
          h: 6,
          size: 9,
          bold: true,
          align: 'right',
        }),
      ]),
      ...(withTable ? [{ ...table, groupId: weightId, after: rowIds[2], gap: 0 }] : []),
      newLayer('Box', { ...belowWeight, id: boxId, gap: 4, x: 4, y: 68, w: 72, h: 13 }),
      newLayer('Text', {
        ...belowWeight,
        gap: 7,
        text: 'Loan amount',
        x: 6,
        y: 71,
        w: 25,
        bold: true,
      }),
      newLayer('Field', {
        ...belowWeight,
        gap: 6,
        field: 'Amount',
        x: 31,
        y: 70,
        w: 42,
        h: 9,
        size: 14,
        bold: true,
        align: 'right',
      }),
      newLayer('QR code', { ...belowAmount, gap: 4, x: 4, y: 85, w: 22, h: 22 }),
      newLayer('Line', { ...belowAmount, gap: 18, x: 36, y: 99, w: 39, h: 0.25 }),
      newLayer('Text', {
        ...belowAmount,
        gap: 19,
        text: 'Authorized signature',
        x: 36,
        y: 100,
        w: 39,
        h: 6,
        align: 'center',
        size: 8,
      }),
      newLayer('Text', {
        ...belowAmount,
        gap: 29,
        text: 'SAMPLE  /  NOT A PAYMENT RECEIPT',
        x: 5,
        y: 110,
        w: 70,
        h: 5,
        align: 'center',
        size: 7,
        bold: true,
      }),
    ],
  }
}
export function jewelleryReceipt(): Layout {
  const page = receipt(true)
  const header = page.layers.filter((layer) => !layer.after && layer.type !== 'Logo')
  // Read down the paper, left to right. Paint order stays independent.
  header.sort((a, b) => a.y - b.y || a.x - b.x)
  header.forEach((layer, index) => {
    const previous = header[index - 1]
    if (!previous) return
    layer.after = previous.id
    layer.fromTop = true
    layer.gap = layer.y - previous.y
  })
  return page
}

function packet(): Layout {
  return {
    width: 60,
    height: 40,
    layers: [
      newLayer('Field', {
        field: 'Packet',
        x: 3,
        y: 2,
        w: 26,
        h: 7,
        size: 13,
        bold: true,
      }),
      newLayer('Field', {
        field: 'Loan number',
        x: 30,
        y: 2,
        w: 27,
        h: 7,
        align: 'right',
        bold: true,
      }),
      newLayer('Line', { x: 3, y: 10, w: 54 }),
      ...(['Jewellery', 'Purity', 'Weight'] as const).map((field, i) =>
        newLayer('Field', {
          field,
          x: 3 + 18 * i,
          y: 11,
          w: 18,
          h: 6,
          size: 9,
          align: 'center',
        }),
      ),
      newLayer('Barcode', { field: 'Packet', x: 3, y: 18, w: 54, h: 12 }),
      newLayer('Text', {
        text: 'SAMPLE PACKET',
        x: 3,
        y: 32,
        w: 54,
        h: 5,
        align: 'center',
        size: 8,
      }),
    ],
  }
}
export function starter(kind: Kind): Profile {
  return {
    printer: '',
    copies: 1,
    active: true,
    layout: kind === 'Packet label' ? packet() : receipt(),
  }
}

export function fit(layer: Layer, page: Pick<Layout, 'width' | 'height'>): Layer {
  const w = Math.min(page.width, Math.max(1, layer.w))
  const h =
    layer.type === 'Dynamic table'
      ? layer.h
      : Math.min(page.height, Math.max(layer.type === 'Line' ? 0.1 : 1, layer.h))
  return {
    ...layer,
    w,
    h,
    x: Math.max(0, Math.min(page.width - w, layer.x)),
    y: Math.max(
      0,
      Math.min(page.height - (layer.type === 'Dynamic table' ? 0 : h), layer.y),
    ),
  }
}
export function resize(
  page: Layout,
  width: number,
  height: number,
  scale = true,
): Layout {
  if (!scale)
    return {
      ...page,
      width,
      height,
      layers: page.layers.map((item) => fit(item, { width, height })),
    }
  const sx = width / page.width,
    sy = height / page.height
  const layers = page.layers.map((layer) =>
    fit(
      {
        ...layer,
        x: layer.x * sx,
        y: layer.y * sy,
        gap: layer.gap === undefined ? undefined : Math.min(420, layer.gap * sy),
        w: layer.w * sx,
        h: layer.h * sy,
        size: Math.min(96, Math.max(4, layer.size * Math.min(sx, sy))),
      },
      { width, height },
    ),
  )
  return { ...page, width, height, layers }
}

export function caption(layer: Layer) {
  if (layer.type === 'Dynamic table') return (layer.source ?? 'Jewellery') + ' table'
  if (layer.type === 'Text') return layer.text || 'Text'
  return layer.type === 'Field' ? layer.field : layer.type
}
