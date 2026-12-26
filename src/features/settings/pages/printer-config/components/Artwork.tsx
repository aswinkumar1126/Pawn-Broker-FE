import { loadPrintFonts } from '../content/fonts'
import { paginate } from '../content/pagination'
import { resolveLayout } from '../content/geometry'
import { hidden } from '../content/visibility'
import { useLayoutEffect, useRef } from 'react'
import { companyDetails } from '@/app/company'
import { paint } from '../content/render'
import type { Fields, Layout } from '../types'

let image: Promise<HTMLImageElement> | undefined
function loadLogo() {
  if (!image) {
    const logo = new Image()
    logo.crossOrigin = 'anonymous'
    logo.src = companyDetails.logoUrl || '/company.svg'
    image = logo
      .decode()
      .then(() => logo)
      .catch((error) => {
        image = undefined
        throw error
      })
  }
  return image
}
type Props = {
  page: Layout
  fields: Fields
  thumbnail?: boolean
  output?: boolean
  onReady?: (sheet: Layout, ok: boolean) => void
}
export function Artwork({ page, fields, output, onReady, thumbnail }: Props) {
  const local = useRef<HTMLCanvasElement>(null)

  const warning = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    let live = true
    const canvas = local.current!
    const message = warning.current!
    onReady?.(page, false)
    message.hidden = true
    async function render() {
      try {
        const visiblePage = thumbnail
          ? (paginate(resolveLayout(page, fields))[0] ?? page)
          : page
        await loadPrintFonts(visiblePage)
        const logo = visiblePage.layers.some(
          (layer) => layer.type === 'Logo' && !hidden(layer),
        )
          ? await loadLogo()
          : undefined
        if (!live) return
        paint(canvas, visiblePage, fields, logo, output ? 300 : thumbnail ? 32 : 150)
        onReady?.(page, true)
      } catch {
        if (live) message.hidden = false
      }
    }
    void render()
    return () => {
      live = false
    }
  }, [page, fields, onReady, output, thumbnail])
  return (
    <>
      <canvas
        className="block h-full w-full"
        ref={local}
      />
      <span
        ref={warning}
        hidden
        className="absolute inset-x-0 top-0 bg-card p-2 text-destructive"
      >
        Cannot render the font, logo or code. Check the template.
      </span>
    </>
  )
}
