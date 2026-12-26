import { printFont } from './fonts'
import { tableRows, tableData } from './table'
import { hidden } from './visibility'
import QRCode from 'qrcode'
import JsBarcode from 'jsbarcode'
import { pointsPerMm } from '../constants/paper'
import type { Fields, Layer, Layout } from '../types'

function draw(
  ctx: CanvasRenderingContext2D,
  layer: Layer,
  fields: Fields,
  logo?: HTMLImageElement,
) {
  const { type, w, h, color, font, size, bold, align } = layer
  const value = type === 'Text' ? layer.text : fields[layer.field]
  ctx.fillStyle = color
  if (type === 'Dynamic table') {
    const model = tableData(layer, fields)
    const rows = tableRows(model, layer.totals, layer.range)
    if (!rows.length) return
    const height = h / rows.length

    rows.forEach((cells, index) => {
      const y = index * height
      const emphasis =
        index === 0 || (layer.totals !== false && index === rows.length - 1)
      ctx.fillStyle = color
      if (emphasis) {
        ctx.globalAlpha = index === 0 ? 0.1 : 0.05
        ctx.fillRect(0, y, w, height)
        ctx.globalAlpha = 1
      }
      ctx.fillRect(0, y + height - 0.16, w, 0.16)
      let x = 0
      cells.forEach((text, column) => {
        const width = model.columns[column].mm
        const padding = Math.min(1, width / 8)
        ctx.save()
        ctx.translate(x + padding, y + 0.25)
        draw(
          ctx,
          {
            ...layer,
            type: 'Text',
            text,
            w: width - 2 * padding,
            h: height - 0.5,
            bold: emphasis || bold,
            align: model.columns[column].align,
          },
          fields,
        )
        ctx.restore()
        x += width
      })
    })
  } else if (type === 'Box' || type === 'Line') {
    ctx.fillRect(0, 0, w, h)
  } else if (type === 'Logo') {
    if (!logo) return
    const scale = Math.min(w / logo.naturalWidth, h / logo.naturalHeight)
    const width = logo.naturalWidth * scale,
      height = logo.naturalHeight * scale
    ctx.drawImage(logo, (w - width) / 2, (h - height) / 2, width, height)
  } else if (type === 'QR code') {
    const code = QRCode.create(value, { errorCorrectionLevel: 'M' }).modules
    const side = Math.min(w, h)
    const unit = side / (code.size + 8)
    ctx.translate((w - side) / 2, (h - side) / 2)
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, side, side)
    ctx.fillStyle = 'black'
    for (let r = 0; r < code.size; r++) {
      for (let c = 0; c < code.size; c++) {
        if (code.get(r, c))
          ctx.fillRect((c + 4) * unit, (r + 4) * unit, unit + 0.02, unit + 0.02)
      }
    }
  } else if (type === 'Barcode') {
    const bars = document.createElement('canvas')
    JsBarcode(bars, value, {
      format: 'CODE128',
      displayValue: false,
      width: 4,
      height: 100,
      margin: 0,
      marginLeft: 40,
      marginRight: 40,
    })
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(bars, 0, 0, w, h)
  } else {
    // Measure at a stable size, then scale to fit the allocated millimetres.
    ctx.font = printFont(font, bold)
    const factor = Math.min(
      size / (pointsPerMm * 100),
      h / 115,
      w / Math.max(1, ctx.measureText(value).width),
    )
    ctx.textAlign = align
    ctx.textBaseline = 'middle'
    ctx.translate(align === 'left' ? 0 : align === 'right' ? w : w / 2, h / 2)
    ctx.scale(factor, factor)
    ctx.fillText(value, 0, 0)
  }
}

export function paint(
  canvas: HTMLCanvasElement,
  page: Layout,
  fields: Fields,
  logo?: HTMLImageElement,
  dpi = 150,
) {
  const scale = dpi / 25.4
  canvas.width = Math.round(page.width * scale)
  canvas.height = Math.round(page.height * scale)
  const ctx = canvas.getContext('2d')!
  ctx.scale(canvas.width / page.width, canvas.height / page.height)
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, page.width, page.height)
  for (const layer of page.layers) {
    if (hidden(layer)) continue
    ctx.save()
    ctx.translate(layer.x, layer.y)
    ctx.beginPath()
    ctx.rect(0, 0, layer.w, layer.h)
    ctx.clip()
    draw(ctx, layer, fields, logo)
    ctx.restore()
  }
}
