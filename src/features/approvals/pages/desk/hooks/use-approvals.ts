import { create } from 'zustand'
import { useWorkspace } from '@/app/workspace'
import { readBook, writeBook } from '../api/session'
import { people } from '../constants/options'
import { submit, decide } from '../content/workflow'
import {
  policy,
  type Person,
  type Book,
  type Request,
  type Decision,
  type Snapshot,
  type Policy,
} from '../types'
import { toast } from 'sonner'

type Desk = {
  book: Book
  person: Person
  focus?: string
  send: (
    input: Pick<Request, 'id' | 'reference' | 'kind'>,
    values: Snapshot,
    note?: string,
  ) => boolean
  review: (targets: Request[], action: Decision, note: string) => boolean
  remind: (due: Request[], now: number) => boolean
  configure: (rules: Policy) => boolean
}
function initial() {
  return {
    book: readBook(useWorkspace.getState().branch),
    person: 'checker' as Person,
    focus: undefined,
  }
}
export const useApprovals = create<Desk>((set, get) => {
  function commit(build: () => Book) {
    try {
      const book = build()
      writeBook(useWorkspace.getState().branch, book)
      set({ book })
      return true
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to save the request.')
      return false
    }
  }
  return {
    ...initial(),
    send(input, values, note) {
      return commit(() => {
        const { book } = get()
        // The loan and transaction forms always belong to the demo maker.
        const next = submit(book, 'maker', input, values, Date.now(), note)
        return {
          ...book,
          requests: [next, ...book.requests.filter((r) => r.id !== input.id)],
        }
      })
    },
    review(targets, action, note) {
      return commit(() =>
        decide(get().book, get().person, targets, action, note, Date.now()),
      )
    },
    remind(due, now) {
      return commit(() => {
        const { book } = get()
        return {
          ...book,
          requests: book.requests.map((r) => {
            if (!due.includes(r)) return r
            const by = r.route[r.step]
            const event = {
              action: 'Reminder',
              at: now,
              by,
              level: r.step + 1,
              version: r.versions.length,
              note:
                'Review overdue. Escalation flagged for ' +
                people[r.route[r.step + 1] ?? 'head'].name +
                '.',
            }
            return { ...r, history: [...r.history, event] }
          }),
        }
      })
    },
    configure(rules) {
      return commit(() => {
        if (get().person !== 'head')
          throw Error('Only the regional head can change the routing rules.')
        return { ...get().book, rules: policy.parse(rules) }
      })
    },
  }
})
useWorkspace.subscribe((next, prev) => {
  if (next.branch !== prev.branch) useApprovals.setState(initial())
})
