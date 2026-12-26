import { useState } from 'react'
import {
  BadgeCheck,
  CalendarClock,
  ChevronDown,
  FileText,
  Gem,
  NotebookPen,
  UserPen,
  Wallet,
} from 'lucide-react'
import { useActivity } from '@/app/activity'
import { Button } from '@/components/ui/button'
import { DataState } from '@/components/ui/data-state'
import { useClock } from '@/features/approvals/pages/desk/hooks/use-reminders'
import {
  useDisplay,
  useDisplaySettings,
} from '@/features/settings/pages/appearance/hooks/use-display'
import { recordId } from '@/features/workspace/content/tabs'
import { useTabNavigation } from '@/features/workspace/hooks/use-navigation'
import type { TabName } from '../constants/options'
import { eventKinds, groupByDay, timelineOf, type EventKind } from '../content/timeline'
import type { Profile } from '../types'

const icons = {
  Loans: Gem,
  Payments: Wallet,
  Approvals: BadgeCheck,
  Documents: FileText,
  'Follow-ups': CalendarClock,
  Notes: NotebookPen,
  Changes: UserPen,
}
export function SmartTimeline({
  profile,
  limit: first = 20,
  compact,
  receipt,
  show,
}: {
  profile: Profile
  limit?: number
  compact?: boolean
  receipt: (id: string) => void
  show: (tab: TabName) => void
}) {
  const format = useDisplay()
  const privacy = useDisplaySettings((s) => s.settings.privacy)
  const now = useClock((s) => s.now)
  const activity = useActivity((s) => s.events)
  const { go } = useTabNavigation()
  const [kinds, setKinds] = useState<EventKind[]>([])
  const [open, setOpen] = useState<string[]>([])
  const [limit, setLimit] = useState(first)
  const all = timelineOf(profile, activity, format, privacy)
  const events = all.filter((e) => !kinds.length || kinds.includes(e.kind))
  const visible = events.slice(0, limit)
  const expandable = visible.filter((e) => e.steps.length || e.by).map((e) => e.id)
  const flip = <T,>(list: T[], item: T) =>
    list.includes(item) ? list.filter((i) => i !== item) : [...list, item]
  return (
    <>
      {!compact && (
        <div className="c360-panel-head">
          <div
            className="c360-filters"
            role="group"
            aria-label="Filter timeline"
          >
            {eventKinds.map((kind) => (
              <button
                key={kind}
                aria-pressed={kinds.includes(kind)}
                onClick={() => setKinds(flip(kinds, kind))}
              >
                {kind}
              </button>
            ))}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setOpen(open.length ? [] : expandable)}
          >
            {open.length ? 'Collapse all' : 'Expand all'}
          </Button>
        </div>
      )}
      <div className="c360-timeline">
        {groupByDay(visible, now).map((group) => (
          <section
            key={group.label}
            aria-label={group.label}
          >
            <h3>{group.label}</h3>
            <ol>
              {group.events.map((event) => {
                const Icon = icons[event.kind]
                const expanded = open.includes(event.id)
                const more = !!event.steps.length || !!event.by
                return (
                  <li
                    key={event.id}
                    data-kind={event.kind}
                  >
                    <span className="c360-node">
                      <Icon
                        size={14}
                        aria-hidden
                      />
                    </span>
                    <div>
                      <button
                        disabled={!more}
                        aria-expanded={more ? expanded : undefined}
                        onClick={() => setOpen(flip(open, event.id))}
                      >
                        <strong>{event.title}</strong>
                        {more && <ChevronDown size={14} />}
                        <span>{event.summary}</span>
                      </button>
                      {expanded && (
                        <div className="c360-steps">
                          <ul>
                            {event.steps.map((step, i) => (
                              <li key={i}>{step}</li>
                            ))}
                            <li>
                              {format.timestamp(event.at)}
                              {event.by && ' · ' + event.by}
                            </li>
                          </ul>
                          <p>
                            {event.receipt && (
                              <button onClick={() => receipt(event.receipt!)}>
                                View receipt
                              </button>
                            )}
                            {event.loan && (
                              <button onClick={() => go(recordId(event.loan!))}>
                                Open {event.loan}
                              </button>
                            )}
                            {event.tab && (
                              <button onClick={() => show(event.tab!)}>
                                Show in profile
                              </button>
                            )}
                          </p>
                        </div>
                      )}
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>
        ))}
      </div>
      {!events.length && (
        <DataState
          state="empty"
          message="No activity of this kind"
        />
      )}
      {!compact && events.length > limit && (
        <button
          className="c360-more"
          onClick={() => setLimit(limit + 20)}
        >
          Show {Math.min(20, events.length - limit)} older activities
        </button>
      )}
      {compact && events.length > limit && (
        <button
          className="c360-more"
          onClick={() => show('timeline')}
        >
          Open full timeline
        </button>
      )}
    </>
  )
}
