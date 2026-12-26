import { lazy, Suspense, useState } from 'react'
import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Branch, Loan } from '@/app/demo'

const Preview = lazy(async () => ({
  default: (await import('./PrintPreview')).PrintPreview,
}))
export function RecordPrint({ loan, branch }: { loan: Loan; branch: Branch }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button
        className="my-3 w-full"
        variant="outline"
        onClick={() => setOpen(true)}
      >
        <Printer size={16} />
        Print receipt or label
      </Button>
      {open && (
        <Suspense fallback={<p>Preparing preview…</p>}>
          <Preview
            branch={branch}
            loan={loan}
            close={() => setOpen(false)}
          />
        </Suspense>
      )}
    </>
  )
}
