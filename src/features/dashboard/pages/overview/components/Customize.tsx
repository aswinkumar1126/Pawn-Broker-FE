import { useState } from 'react'
import { SlidersHorizontal, ArrowDown, ArrowUp } from 'lucide-react'
import { Drawer } from '@/components/ui/overlay'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useWorkspace } from '@/app/workspace'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { names, metrics, descriptions, defaultGoals } from '../constants/options'
import { createLayout, move } from '../content/layout'
import type { Builder } from '../hooks/use-widgets'
import type { Widget, Metric } from '../types'

function Order({
  index,
  total,
  title,
  onMove,
}: {
  index: number
  total: number
  title: string
  onMove: (i: number) => void
}) {
  return (
    <div className="flex">
      {[-1, 1].map((d) => (
        <Button
          key={d}
          variant="ghost"
          size="icon"
          aria-label={'Move ' + title + (d < 0 ? ' up' : ' down')}
          disabled={index + d < 0 || index + d >= total}
          onClick={() => onMove(index + d)}
        >
          {d < 0 ? <ArrowUp size={15} /> : <ArrowDown size={15} />}
        </Button>
      ))}
    </div>
  )
}
function toggle<T>(list: T[], key: T) {
  return list.includes(key) ? list.filter((k) => k !== key) : [...list, key]
}

export function Customize({ builder: b }: { builder: Builder }) {
  const { layout, options } = b
  const branch = useWorkspace((s) => s.branch)
  const { hideAmounts } = useDisplay()
  const [open, show] = useState(false)
  const [section, choose] = useState('Widgets')
  const [draft, set] = useState(layout)
  const visible = (name: Widget) =>
    (name !== 'Targets' || options.dashboardTargets) &&
    (name !== 'Branch comparison' || options.dashboardBranches)
  const items = draft.items.filter(visible)
  const goals = draft.goals[branch.costId] ?? defaultGoals
  const valid = Object.values(goals).every((n) => n > 0 && n <= 999999999999)
  const tabs = [
    'Widgets',
    ...(options.dashboardKpis ? ['KPI cards'] : []),
    ...(options.dashboardTargets && !hideAmounts ? ['Targets'] : []),
  ]
  const tab = tabs.includes(section) ? section : 'Widgets'
  function metricRow(key: Metric) {
    const index = draft.metrics.indexOf(key)
    return (
      <div
        className="db-setting"
        key={key}
      >
        <label>
          <input
            type="checkbox"
            checked={index >= 0}
            disabled={index >= 0 && draft.metrics.length === 1}
            onChange={() => set({ ...draft, metrics: toggle(draft.metrics, key) })}
          />
          {key}
        </label>
        {index >= 0 && (
          <>
            <Order
              index={index}
              total={draft.metrics.length}
              title={key}
              onMove={(i) => set({ ...draft, metrics: move(draft.metrics, index, i) })}
            />
            <Input
              className="col-span-full"
              aria-label={key + ' label'}
              placeholder={key}
              maxLength={32}
              value={draft.labels[key] ?? ''}
              onChange={(e) =>
                set({ ...draft, labels: { ...draft.labels, [key]: e.target.value } })
              }
            />
          </>
        )}
      </div>
    )
  }
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          set(layout)
          choose('Widgets')
          show(true)
        }}
      >
        <SlidersHorizontal size={15} />
        Customize
      </Button>
      <Drawer
        title="Customize dashboard"
        description={'Choose what appears on ' + layout.name + '. Select Done to save.'}
        open={open}
        onOpenChange={show}
      >
        <div className="db-tabs">
          {tabs.map((name) => (
            <button
              key={name}
              aria-pressed={tab === name}
              onClick={() => choose(name)}
            >
              {name}
            </button>
          ))}
        </div>
        {tab === 'Widgets' && (
          <>
            {[...draft.items, ...names.filter((n) => !draft.items.includes(n))]
              .filter(visible)
              .map((key) => {
                const index = draft.items.indexOf(key)
                return (
                  <div
                    key={key}
                    className="db-setting"
                  >
                    <label>
                      <input
                        type="checkbox"
                        checked={index >= 0}
                        disabled={index >= 0 && items.length === 1}
                        onChange={() =>
                          set({ ...draft, items: toggle(draft.items, key) })
                        }
                      />
                      {key}
                    </label>
                    {index >= 0 && (
                      <Order
                        index={items.indexOf(key)}
                        total={items.length}
                        title={key}
                        onMove={(i) =>
                          set({
                            ...draft,
                            items: move(
                              draft.items,
                              index,
                              draft.items.indexOf(items[i]),
                            ),
                          })
                        }
                      />
                    )}
                    <p className="col-span-full text-xs text-muted-foreground">
                      {descriptions[key]}
                    </p>
                  </div>
                )
              })}
          </>
        )}
        {tab === 'KPI cards' && (
          <>
            <p className="text-xs text-muted-foreground">
              Select, rename and reorder cards in Portfolio. Flow cards use the chosen
              period. Other cards show current loan records.
            </p>
            {[...draft.metrics, ...metrics.filter((m) => !draft.metrics.includes(m))].map(
              metricRow,
            )}
          </>
        )}
        {tab === 'Targets' && (
          <div className="grid gap-4 text-sm">
            <p>
              Monthly targets for {branch.name} in this layout. The dashboard multiplies
              them by the number of months selected.
            </p>
            {(['disbursed', 'collected'] as const).map((key) => (
              <label key={key}>
                Monthly {key} target (₹)
                <Input
                  type="number"
                  min={1}
                  max={999999999999}
                  value={goals[key] || ''}
                  onChange={(e) =>
                    set({
                      ...draft,
                      goals: {
                        ...draft.goals,
                        [branch.costId]: { ...goals, [key]: Number(e.target.value) },
                      },
                    })
                  }
                />
              </label>
            ))}
            {!valid && <p role="alert">Enter positive targets of up to 12 digits.</p>}
            {!items.includes('Targets') && (
              <Button
                variant="outline"
                onClick={() => set({ ...draft, items: [...draft.items, 'Targets'] })}
              >
                Add targets widget
              </Button>
            )}
          </div>
        )}
        <div className="db-footer">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => set(createLayout(layout.name))}
          >
            Restore defaults
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => show(false)}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            disabled={!valid || !items.length}
            onClick={() => {
              b.replace(draft)
              show(false)
            }}
          >
            Done
          </Button>
        </div>
      </Drawer>
    </>
  )
}
