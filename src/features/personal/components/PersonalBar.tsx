import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ListChecks, SlidersHorizontal } from 'lucide-react'
import { useWorkspace } from '@/app/workspace'
import { useChecklist } from '@/features/tasks/pages/checklist/hooks/use-checklist'
import { useTheme } from '@/theme/use-theme'
import { usePayment } from '../hooks/use-payment'
import { useTools } from '../hooks/use-tools'
import { EditTools } from './EditTools'
import { QuickEntry } from './QuickEntry'
import './personal.css'

const PaymentHost = lazy(async () => ({
  default: (await import('./PaymentHost')).PaymentHost,
}))

function ChecklistChip() {
  const { finished, total } = useChecklist()
  return (
    <Link
      to="/checklist"
      className="personal-chip"
      aria-label={`Daily checklist, ${finished} of ${total} done`}
    >
      <ListChecks size={15} />
      {finished}/{total}
    </Link>
  )
}

export function PersonalBar() {
  const options = useTheme((s) => s.options)
  const openPanel = useWorkspace((s) => s.open)
  const { ids, chosen, save, run } = useTools()
  const [editing, edit] = useState(false)
  const paying = usePayment((s) => !!s.request)
  const visible = options.personalTools
  const expert = options.experience === 'Expert'
  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        !event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        document.querySelector('[role="dialog"],[role="menu"],[role="listbox"]')
      )
        return
      const digit = /^Digit([1-9])$/.exec(event.code)
      if (digit && visible) {
        const tool = chosen[Number(digit[1]) - 1]
        if (!tool) return
        run(tool)
      } else if (event.key.toLowerCase() === 'h') openPanel('help')
      else if (event.key.toLowerCase() === 'q' && expert)
        document.getElementById('quick-entry')?.focus()
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [chosen, run, visible, expert, openPanel])
  return (
    <>
      <div className="personal-bar">
        {visible && (
          <div
            role="group"
            aria-label="My tools"
          >
            {chosen.map((tool, i) => (
              <button
                key={tool.id}
                title={tool.label + ' (Alt ' + (i + 1) + ')'}
                onClick={() => run(tool)}
              >
                <tool.icon size={15} />
                <span>{tool.label}</span>
              </button>
            ))}
            <button
              aria-label="Edit my tools"
              title="Edit my tools"
              onClick={() => edit(true)}
            >
              <SlidersHorizontal size={15} />
            </button>
          </div>
        )}
        {expert && <QuickEntry />}
        {options.dailyChecklist && <ChecklistChip />}
      </div>
      {editing && (
        <EditTools
          ids={ids}
          save={save}
          close={() => edit(false)}
        />
      )}
      {paying && (
        <Suspense fallback={null}>
          <PaymentHost />
        </Suspense>
      )}
    </>
  )
}
