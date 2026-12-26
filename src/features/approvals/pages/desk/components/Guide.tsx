import { Modal } from '@/components/ui/overlay'
import { Button } from '@/components/ui/button'
export function Guide({ close }: { close: () => void }) {
  return (
    <Modal
      open
      title="How approvals work"
      description="Try both roles in this demo. Each reviewer has a separate step."
      onOpenChange={(v) => {
        if (!v) close()
      }}
    >
      <ol className="grid gap-4 text-sm">
        <li>
          <strong>1 · Make a request</strong>
          <p>
            Submit a new gold loan or record a repayment or redemption. The maker cannot
            approve their own submission.
          </p>
        </li>
        <li>
          <strong>2 · Check the details</strong>
          <p>
            Choose the assigned demo profile. Open a request and compare the amounts,
            jewellery and documents with your source information.
          </p>
        </li>
        <li>
          <strong>3 · Decide</strong>
          <p>
            Approve advances one level. Send back asks the maker for corrections. Reject
            closes the request. Explain every return and rejection.
          </p>
        </li>
        <li>
          <strong>4 · Follow up</strong>
          <p>
            Corrected requests restart at level one. Overdue reminders appear here. Choose
            Regional head to configure future levels, thresholds and timing.
          </p>
        </li>
      </ol>
      <Button
        className="mt-5 w-full"
        onClick={close}
      >
        Got it
      </Button>
    </Modal>
  )
}
