import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { Check, RotateCcw } from 'lucide-react'
import { Switch } from '@/components/ui/choice'
import {
  densities,
  fontNames,
  fontStacks,
  recommendedType,
  sizeNames,
  typeScales,
} from '@/theme/typography'
import { useTheme } from '@/theme/use-theme'

export function TypographyControls() {
  const format = useDisplay()
  const { font, textSize, contrast, density, update } = useTheme()
  const recommended =
    font === recommendedType.font && textSize === recommendedType.textSize
  const scale = typeScales[textSize]
  return (
    <div className="type-controls">
      <h2>
        Typography
        <button
          type="button"
          aria-label="Restore recommended typography"
          title="Restore recommended typography"
          disabled={recommended}
          className="inline-flex items-center gap-1 text-xs font-medium tracking-normal text-brand-ink hover:underline disabled:hidden"
          onClick={() => update(recommendedType)}
        >
          <RotateCcw size={12} />
          Restore
        </button>
      </h2>
      <p>
        Recommended · {recommendedType.font} at {typeScales[recommendedType.textSize].sm}{' '}
        px
      </p>
      <fieldset>
        <legend className="mb-2 text-xs font-semibold">Font family</legend>
        <div className="grid grid-cols-2 gap-2">
          {fontNames.map((name) => (
            <button
              type="button"
              key={name}
              aria-pressed={font === name}
              onClick={() => update({ font: name })}
              className="flex min-w-0 items-center gap-2 rounded-lg last:col-span-2 border border-border px-2.5 py-2 text-sm hover:bg-muted aria-pressed:border-brand-ink aria-pressed:bg-muted aria-pressed:text-brand-ink"
              style={{ fontFamily: fontStacks[name] }}
            >
              <span
                aria-hidden
                className="text-lg font-semibold leading-tight"
              >
                Aa
              </span>
              <span className="truncate">{name}</span>
              {font === name && (
                <Check
                  className="ml-auto shrink-0"
                  size={13}
                />
              )}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-4">
        <legend className="text-xs font-semibold">Font size</legend>
        <div className="switcher type-sizes">
          {sizeNames.map((size) => (
            <button
              type="button"
              key={size}
              aria-pressed={textSize === size}
              onClick={() => update({ textSize: size })}
            >
              <span>{size}</span>
              <span className="text-2xs tabular-nums">{typeScales[size].sm} px</span>
            </button>
          ))}
        </div>
      </fieldset>
      <div
        className="mt-3 rounded-xl border border-border p-3"
        aria-label="Typography sample"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-1">
          <strong className="text-md">Loan summary</strong>
          <strong className="text-md tabular-nums">{format.money(82500)}</strong>
        </div>
        <div className="mt-1 text-sm">Ananya Rao · GL-2048</div>
        <div className="mt-1 text-2xs text-muted-foreground">
          Sample · {scale.sm} px body / {scale['2xs']} px notes
        </div>
      </div>
      <fieldset className="mt-4">
        <legend className="text-xs font-semibold">Workspace density</legend>
        <div className="switcher density-choices">
          {densities.map((option) => (
            <button
              type="button"
              key={option}
              aria-pressed={option === density}
              onClick={() => update({ density: option })}
            >
              {option}
            </button>
          ))}
        </div>
        <div className="mt-1 text-2xs text-muted-foreground">
          Adjust spacing without changing text or print sizes.
        </div>
      </fieldset>
      <div className="mt-4">
        <Switch
          label="Higher contrast"
          checked={contrast}
          onCheckedChange={(value) => update({ contrast: value })}
        />
        <div className="mt-1 text-2xs text-muted-foreground">
          Strengthen secondary text and borders.
        </div>
      </div>
    </div>
  )
}
