import { receiptTypes, type ReceiptType } from '../types'
export function ReceiptTypePicker({
  value,
  change,
}: {
  value: ReceiptType
  change: (value: ReceiptType) => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-muted-foreground">Receipt type</span>
      <div
        role="group"
        aria-label="Receipt type"
        className="inline-flex max-w-full gap-0.5 rounded-lg bg-muted p-1"
      >
        {receiptTypes.map((type) => (
          <button
            key={type}
            type="button"
            aria-pressed={type === value}
            onClick={() => change(type)}
            className="flex-1 rounded-md px-1.5 py-1 text-xs font-semibold text-muted-foreground hover:text-foreground aria-pressed:bg-card aria-pressed:text-brand-ink aria-pressed:shadow-sm"
          >
            {type}
          </button>
        ))}
      </div>
    </div>
  )
}
