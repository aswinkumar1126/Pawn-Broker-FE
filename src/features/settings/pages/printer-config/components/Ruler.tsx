import { memo } from 'react'

export const Ruler = memo(function Ruler({
  mm,
  scale,
  vertical = false,
}: {
  mm: number
  scale: number
  vertical?: boolean
}) {
  const labelStep = scale < 1.5 ? 50 : scale < 3.8 ? 20 : scale < 8 ? 10 : 5
  const tickStep = scale < 2 ? 5 : 1
  const length = mm * scale
  return (
    <svg
      className={vertical ? 'studio-ruler vertical' : 'studio-ruler horizontal'}
      width={vertical ? 22 : length}
      height={vertical ? length : 22}
      aria-label={vertical ? 'Vertical ruler in mm' : 'Horizontal ruler in mm'}
    >
      <g transform={vertical ? 'translate(0 ' + length + ') rotate(-90)' : undefined}>
        {Array.from({ length: Math.floor(mm / tickStep) + 1 }, (_, i) => {
          const n = i * tickStep
          const pos = vertical ? length - n * scale : n * scale
          const major = n % labelStep === 0
          return (
            <g key={n}>
              <path
                d={'M' + pos + ' 22v-' + (major ? 8 : n % 5 === 0 ? 6 : 3)}
                stroke="currentColor"
                opacity={major ? 1 : 0.55}
              />
              {major && (
                <text
                  x={pos}
                  y={11}
                  fontSize="9"
                  textAnchor={pos === 0 ? 'start' : pos > length - 9 ? 'end' : 'middle'}
                  fill="currentColor"
                >
                  {n}
                </text>
              )}
            </g>
          )
        })}
      </g>
    </svg>
  )
})
