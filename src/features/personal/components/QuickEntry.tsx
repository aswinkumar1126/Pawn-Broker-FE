import { useState } from 'react'
import { Zap } from 'lucide-react'
import { useWorkspace } from '@/app/workspace'
import { parseEntry } from '../content/quick-entry'
import { usePayment } from '../hooks/use-payment'

/** Expert mode: one typed line fills the payment form, ready to check and send. */
export function QuickEntry() {
  const loans = useWorkspace((s) => s.branch.loans)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  return (
    <form
      className="quick-entry"
      onSubmit={(event) => {
        event.preventDefault()
        const entry = parseEntry(
          text,
          loans
            .filter((l) => l.status === 'Active' || l.status === 'Overdue')
            .map((l) => l.reference),
        )
        if (typeof entry === 'string') {
          setError(entry)
          return
        }
        usePayment.setState({ request: entry })
        setText('')
      }}
    >
      <Zap size={14} />
      <input
        id="quick-entry"
        aria-label="Quick entry"
        aria-invalid={!!error}
        autoComplete="off"
        placeholder="2048 int 1200 upi"
        title="Loan number, then int, repay, redeem or renew. Amount and mode are optional. Shortcut: Alt Q"
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setError('')
        }}
      />
      {error && <span role="alert">{error}</span>}
    </form>
  )
}
