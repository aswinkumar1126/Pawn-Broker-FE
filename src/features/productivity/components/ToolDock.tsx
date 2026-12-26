import { useState } from 'react'
import { ArrowRight, X } from 'lucide-react'
import { useTheme } from '@/theme/use-theme'
import { visibleShortcuts } from '../constants/shortcuts'
import { Modal } from '@/components/ui/overlay'
import { Button } from '@/components/ui/button'
import { useWorkspace } from '@/app/workspace'
import { useTabs } from '@/features/workspace/hooks/use-tabs'
import { useTabNavigation } from '@/features/workspace/hooks/use-navigation'
import {
  recordFor,
  customerFor,
  titleOf,
  iconOf,
} from '@/features/workspace/content/tabs'
import type { TabId } from '@/features/workspace/types'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import { Calculator } from './Calculator'
import { ScreenLock } from './ScreenLock'
import { useLock } from '../hooks/use-lock'
import type { Tool } from '../types'
import './tools.css'

export function ToolDock() {
  const [tool, open] = useState<Tool>()
  const [calculator, toggle] = useState(false)
  const close = () => open(undefined)
  const { tabs, enabled, split, recent } = useTabs()
  const { active, go } = useTabNavigation()
  const branch = useWorkspace((s) => s.branch)
  const format = useDisplay()
  const lock = useLock()
  const options = useTheme((state) => state.options)
  const shortcuts = visibleShortcuts(options, enabled)
  const actions = {
    showCalculator: () => toggle(!calculator),
    showRecent: () => open('recent'),
    showSplit: () => open('split'),
    showLock: () => open('lock'),
  }
  const pressed = {
    showCalculator: calculator,
    showRecent: undefined,
    showSplit: !!split,
    showLock: !!lock.state,
  }
  const find = (id: TabId) => recordFor(id, branch) ?? customerFor(id, branch)
  const records = recent.filter(find)
  const pages = Array.from(
    new Set<TabId>([
      ...tabs.map((t) => t.id),
      ...records,
      '/loans',
      '/customers',
      '/ledger',
      '/loans/new',
    ]),
  ).filter((id) => id !== active)
  const list = tool === 'recent' ? records : pages
  function choose(id: TabId) {
    if (tool === 'recent') go(id)
    else
      useTabs.setState((s) => ({
        split: id,
        tabs: s.tabs.some((t) => t.id === id)
          ? s.tabs
          : [...s.tabs, { id, pinned: false }],
        mounted: s.mounted.includes(id) ? s.mounted : [...s.mounted, id],
      }))
    close()
  }
  return (
    <>
      {(shortcuts.length > 0 || split) && (
        <div
          className="tool-dock"
          role="group"
          aria-label="Productivity tools"
        >
          {shortcuts.map(({ key, title, label, icon: Icon }) => (
            <button
              key={key}
              title={title}
              aria-label={title}
              aria-pressed={pressed[key]}
              onClick={actions[key]}
            >
              <Icon />
              {key !== 'showLock' && <span>{label}</span>}
            </button>
          ))}
          {split && (
            <button
              title="Exit split view"
              aria-label="Exit split view"
              onClick={() => useTabs.setState({ split: undefined })}
            >
              <X />
            </button>
          )}
        </div>
      )}
      <Calculator
        open={calculator}
        close={() => toggle(false)}
      />
      {(tool === 'lock' || lock.state?.locked) && (
        <ScreenLock
          key={String(lock.state?.locked)}
          controller={lock}
          close={close}
        />
      )}
      {(tool === 'recent' || tool === 'split') && (
        <Modal
          open
          onOpenChange={(v) => {
            if (!v) close()
          }}
          title={tool === 'recent' ? 'Recent records' : 'Split workspace'}
          description={
            tool === 'recent'
              ? branch.name + ' · Recently opened loans and customers'
              : 'Choose a page for the second pane. Select its tab to swap sides.'
          }
        >
          {!list.length && (
            <p className="text-sm">Open a loan or customer to see it here.</p>
          )}
          {list.map((id) => {
            const Icon = iconOf(id),
              loan = find(id)
            return (
              <button
                className="tool-choice"
                key={id}
                onClick={() => choose(id)}
              >
                <Icon size={16} />
                <span>
                  {titleOf(id)}
                  {loan && (
                    <small className="block text-xs text-muted-foreground">
                      {format.customer(loan.customer.label)} · {loan.customer.id}
                    </small>
                  )}
                </span>
                <ArrowRight size={14} />
              </button>
            )
          })}
          {tool === 'recent' && list.length > 0 && (
            <Button
              className="mt-4"
              variant="outline"
              size="sm"
              onClick={() =>
                useTabs.setState({ recent: recent.filter((id) => !records.includes(id)) })
              }
            >
              Clear recent records
            </Button>
          )}
        </Modal>
      )}
    </>
  )
}
