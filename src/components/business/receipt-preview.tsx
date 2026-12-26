import { companyDetails } from '@/app/company'
import { useRef, type ReactNode } from 'react'
import { useReactToPrint } from 'react-to-print'
import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function ReceiptPreview({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  const contentRef = useRef<HTMLDivElement>(null)
  const print = useReactToPrint({ contentRef, documentTitle: title })
  return (
    <>
      <div
        ref={contentRef}
        className="rounded-xl border border-border bg-card p-4 print:bg-white print:p-8 print:text-black"
      >
        <p className="mb-1 text-xs font-semibold tracking-wide text-muted-foreground print:text-black">
          {companyDetails.name}
        </p>
        <h2 className="mb-2 border-b border-dashed border-border pb-3 text-base font-semibold text-brand-ink print:text-black">
          {title}
        </h2>
        {children}
      </div>
      <Button
        type="button"
        className="mt-4 w-full"
        variant="outline"
        onClick={() => print()}
      >
        <Printer size={16} />
        Print preview
      </Button>
    </>
  )
}
