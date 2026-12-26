import { useLocation } from '@tanstack/react-router'
import { useState } from 'react'
import { Command } from 'cmdk'
import { useHotkeys } from 'react-hotkeys-hook'
import { Search } from 'lucide-react'
import { Button } from './button'
import { Modal } from './overlay'

type Action = { name: string; run: () => void }

export function CommandPalette({ actions }: { actions: Action[] }) {
  const active = useLocation({ select: (l) => l.pathname === '/components' })
  const [open, setOpen] = useState(false)
  useHotkeys('ctrl+shift+k,meta+shift+k', () => setOpen(true), {
    preventDefault: true,
    enabled: active,
  })
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
      >
        <Search size={15} />
        Find component
        <kbd className="rounded bg-muted px-1.5 py-0.5">Ctrl Shift K</kbd>
      </Button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Find component"
      >
        <Command
          label="Find component"
          loop
        >
          <Command.Input
            className="mb-3 w-full rounded-lg border border-input p-3"
            placeholder="Type a section name…"
          />
          <Command.List>
            <Command.Empty className="p-3 text-muted-foreground">
              No matching section
            </Command.Empty>
            {actions.map((action) => (
              <Command.Item
                key={action.name}
                className="cursor-pointer rounded-lg p-3 data-[selected=true]:bg-muted"
                onSelect={() => {
                  setOpen(false)
                  action.run()
                }}
              >
                {action.name}
              </Command.Item>
            ))}
          </Command.List>
        </Command>
      </Modal>
    </>
  )
}
