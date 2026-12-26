import { useState, type Ref } from 'react'
import { Minus, Plus, Scan } from 'lucide-react'
import type { Report } from '../types'
import { layout, lineText, type Line } from '../content/layout'

export function Paper({ report, ref }: { report: Report; ref: Ref<HTMLDivElement> }) {
  const [zoom, setZoom] = useState(100)
  const { width, height, margin, pages, sizes } = layout(report)
  const unit = (n: number) => (n * 100) / width + 'cqw'
  const measure = document.createElement('canvas').getContext('2d')
  function renderRow(line: Line) {
    if (measure)
      measure.font = (line.bold ? 'bold ' : '') + line.size + 'px Arial, sans-serif'
    const cells = line.merged ? [width - margin * 2] : sizes
    return (
      <tr
        key={line.top}
        style={{
          backgroundColor: line.fill,
          color: line.color,
          fontWeight: line.bold ? 700 : 400,
        }}
      >
        {cells.map((w, i) => {
          const value = lineText(report, line, i)
          const natural =
            measure?.measureText(value).width ?? value.length * 0.57 * line.size
          const size = line.size * Math.min(1, Math.max(1, w - 11) / Math.max(natural, 1))
          return (
            <td
              key={i}
              colSpan={line.merged ? sizes.length : 1}
              style={{
                backgroundColor: line.fills?.[i],
                height: unit(line.height),
                fontSize: unit(size),
                paddingInline: unit(5),
                textAlign: !line.merged && report.columns[i].format ? 'right' : 'left',
                boxShadow: line.border
                  ? 'inset 0 0 0 ' + unit(0.4) + ' #bac6d2'
                  : undefined,
              }}
            >
              {value}
            </td>
          )
        })}
      </tr>
    )
  }
  return (
    <section className="export-preview">
      <div className="proof-toolbar">
        <strong>Preview</strong>
        <span>
          A4 · {pages.length} {pages.length === 1 ? 'page' : 'pages'}
        </span>
        <button
          aria-label="Zoom out"
          disabled={zoom <= 75}
          onClick={() => setZoom(zoom - 25)}
        >
          <Minus size={15} />
        </button>
        <span>{zoom}%</span>
        <button
          aria-label="Zoom in"
          disabled={zoom >= 350}
          onClick={() => setZoom(zoom + 25)}
        >
          <Plus size={15} />
        </button>
        <button
          aria-label="Fit preview"
          onClick={() => setZoom(100)}
        >
          <Scan size={15} />
        </button>
      </div>
      <div className="paper-scroll">
        <div
          style={{
            width: zoom + '%',

            margin: 'auto',
          }}
        >
          <div
            ref={ref}
            className="export-paper"
          >
            {pages.map((page, index) => (
              <div
                className="proof-sheet"
                style={{ aspectRatio: width + '/' + height }}
                key={index}
              >
                <table
                  className="proof-table"
                  style={{
                    top: unit(margin),
                    left: unit(margin),
                    width: unit(width - margin * 2),
                  }}
                >
                  <colgroup>
                    {sizes.map((w, i) => (
                      <col
                        key={i}
                        style={{ width: unit(w) }}
                      />
                    ))}
                  </colgroup>
                  <thead>
                    {page
                      .filter((line) =>
                        ['brand', 'title', 'meta', 'summary', 'header'].includes(
                          line.kind,
                        ),
                      )
                      .map(renderRow)}
                  </thead>
                  <tbody>
                    {page
                      .filter((line) =>
                        ['section', 'data', 'subtotal', 'grand'].includes(line.kind),
                      )
                      .map(renderRow)}
                  </tbody>
                </table>
                {page
                  .filter((line) => line.kind === 'footer')
                  .map((line) => (
                    <div
                      key="footer"
                      className="proof-footer"
                      style={{
                        position: 'absolute',
                        top: unit(line.top),
                        left: unit(margin + 5),
                        right: unit(margin + 5),
                        height: unit(line.height),
                        fontSize: unit(line.size),
                        color: line.color,
                      }}
                    >
                      {line.cells.map((value, i) => (
                        <span key={i}>{value}</span>
                      ))}
                    </div>
                  ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
