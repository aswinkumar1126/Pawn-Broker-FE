import { ArrowDown, ArrowUp } from 'lucide-react'
import { operator } from '@/app/demo'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/choice'
import { Modal } from '@/components/ui/overlay'
import { defaultTools, toolLimit, tools } from '../constants/tools'

export function EditTools({
  ids,
  save,
  close,
}: {
  ids: string[]
  save: (ids: string[]) => void
  close: () => void
}) {
  const ordered = [...tools].sort((a, b) => {
    const place = (id: string) => (ids.includes(id) ? ids.indexOf(id) : tools.length)
    return place(a.id) - place(b.id)
  })
  function move(id: string, step: number) {
    const next = ids.filter((i) => i !== id)
    next.splice(ids.indexOf(id) + step, 0, id)
    save(next)
  }
  return (
    <Modal
      open
      title="My tools"
      description={
        operator.name +
        ' · Choose up to ' +
        toolLimit +
        ' tools. The order sets the shortcut, from Alt + 1 to Alt + 9.'
      }
      onOpenChange={close}
    >
      <ul className="tool-editor">
        {ordered.map(({ id, label, icon: Icon }) => {
          const index = ids.indexOf(id)
          const on = index >= 0
          return (
            <li key={id}>
              <Checkbox
                label={label}
                checked={on}
                disabled={!on && ids.length >= toolLimit}
                onChange={() => save(on ? ids.filter((i) => i !== id) : [...ids, id])}
              />
              <Icon size={15} />
              {on && (
                <>
                  <kbd>Alt {index + 1}</kbd>
                  <button
                    aria-label={'Move ' + label + ' up'}
                    disabled={index === 0}
                    onClick={() => move(id, -1)}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    aria-label={'Move ' + label + ' down'}
                    disabled={index === ids.length - 1}
                    onClick={() => move(id, 1)}
                  >
                    <ArrowDown size={14} />
                  </button>
                </>
              )}
            </li>
          )
        })}
      </ul>
      <div className="mt-4 flex justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => save(defaultTools)}
        >
          Use the default tools
        </Button>
        <Button
          size="sm"
          onClick={close}
        >
          Done
        </Button>
      </div>
    </Modal>
  )
}
