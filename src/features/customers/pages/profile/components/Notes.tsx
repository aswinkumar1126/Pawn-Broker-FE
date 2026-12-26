import { useState } from 'react'
import { Pin, PinOff, Send, Trash2 } from 'lucide-react'
import { operator, type Loan } from '@/app/demo'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/choice'
import { DataState } from '@/components/ui/data-state'
import { Textarea } from '@/components/ui/input'
import { UnsavedChangesGuard } from '@/components/ui/unsaved-changes'
import {
  useDisplay,
  useDisplaySettings,
} from '@/features/settings/pages/appearance/hooks/use-display'
import { useCustomers } from '../hooks/use-customers'
import type { Note, Profile } from '../types'

export function Notes({ loan, profile }: { loan: Loan; profile: Profile }) {
  const format = useDisplay()
  const privacy = useDisplaySettings((s) => s.settings.privacy)
  const change = useCustomers((s) => s.change)
  const [text, setText] = useState('')
  const [important, setImportant] = useState(false)
  const notes = [...profile.record.notes].sort(
    (a, b) => Number(b.pinned) - Number(a.pinned) || Date.parse(b.at) - Date.parse(a.at),
  )
  function add() {
    if (!text.trim()) return
    const note: Note = {
      id: crypto.randomUUID(),
      text: text.trim(),
      important,
      pinned: important,
      at: new Date().toISOString(),
      by: operator.name,
    }
    if (
      change(loan, (r) => ({ notes: [note, ...r.notes] }), {
        title: important ? 'Important remark added' : 'Note added',
        after: note.text,
        covered: true,
      })
    ) {
      setText('')
      setImportant(false)
    }
  }
  function pin(note: Note) {
    change(
      loan,
      (r) => ({
        notes: r.notes.map((n) => (n.id === note.id ? { ...n, pinned: !n.pinned } : n)),
      }),
      {
        title: note.pinned ? 'Note unpinned' : 'Note pinned',
        after: note.text,
        covered: true,
      },
    )
  }
  function remove(note: Note) {
    change(loan, (r) => ({ notes: r.notes.filter((n) => n.id !== note.id) }), {
      title: 'Note deleted',
      before: note.text,
      after: 'Deleted',
    })
  }
  return (
    <>
      <UnsavedChangesGuard dirty={!!text.trim()} />
      <div className="ui-panel c360-note-form">
        <Textarea
          aria-label="Customer note"
          placeholder="Write an internal note. Customers do not see it."
          maxLength={1500}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) add()
          }}
        />
        <div>
          <Checkbox
            label="Important. Pin it and show it in the alerts"
            checked={important}
            onChange={(e) => setImportant(e.target.checked)}
          />
          <Button
            size="sm"
            disabled={!text.trim()}
            onClick={add}
          >
            <Send size={14} />
            Add note
          </Button>
        </div>
      </div>
      {!notes.length && (
        <DataState
          state="empty"
          message="No notes yet"
        />
      )}
      <ul className="c360-notes">
        {notes.map((note) => (
          <li
            key={note.id}
            className="ui-panel"
            data-pinned={note.pinned}
          >
            <p>{privacy ? 'Hidden in privacy mode' : note.text}</p>
            <footer>
              <small>
                {note.by} · {format.timestamp(note.at)}
              </small>
              {note.important && <Badge tone="warning">Important</Badge>}
              <button
                aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                title={note.pinned ? 'Unpin note' : 'Pin note'}
                onClick={() => pin(note)}
              >
                {note.pinned ? <PinOff size={15} /> : <Pin size={15} />}
              </button>
              <button
                aria-label="Delete note"
                title="Delete note"
                onClick={() => remove(note)}
              >
                <Trash2 size={15} />
              </button>
            </footer>
          </li>
        ))}
      </ul>
    </>
  )
}
