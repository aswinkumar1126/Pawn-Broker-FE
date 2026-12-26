import { useLayoutEffect, useContext } from 'react'
import { TabContext } from '@/features/workspace/hooks/tab-context'
import { useTabs } from '@/features/workspace/hooks/use-tabs'
import { useBlocker, useLocation } from '@tanstack/react-router'
import { Modal } from './overlay'
import { Button } from './button'

export function UnsavedChangesGuard({
  dirty,
  onDiscard,
}: {
  dirty: boolean
  onDiscard?: () => void
}) {
  const id = useContext(TabContext)
  const path = useLocation({ select: (l) => l.pathname })
  const enabled = useTabs((s) => s.enabled)
  useLayoutEffect(() => {
    if (id) useTabs.getState().mark(id, enabled && dirty)
  }, [id, dirty, enabled])
  // The component library demonstrates both discarding and keeping an edited form.
  const blocker = useBlocker({
    shouldBlockFn: ({ current, next }) =>
      dirty &&
      current.pathname !== next.pathname &&
      (!enabled ||
        !id ||
        (path === id &&
          id === '/components' &&
          !useTabs.getState().tabs.some((t) => t.id === next.pathname))),
    enableBeforeUnload: dirty && !enabled,
    withResolver: true,
  })
  if (blocker.status !== 'blocked') return null
  return (
    <Modal
      title="Leave this page?"
      description={
        enabled
          ? 'Keep the draft in its tab or discard your edits.'
          : 'Your unsaved edits will be lost.'
      }
      open
      onOpenChange={(open) => {
        if (!open) blocker.reset()
      }}
    >
      <div className="flex flex-wrap justify-end gap-3">
        <Button
          variant="outline"
          onClick={blocker.reset}
        >
          Keep editing
        </Button>
        {enabled && id && <Button onClick={blocker.proceed}>Keep tab open</Button>}
        <Button
          variant="danger"
          onClick={() => {
            onDiscard?.()
            if (id && enabled) useTabs.getState().remove([id])
            blocker.proceed()
          }}
        >
          Discard edits
        </Button>
      </div>
    </Modal>
  )
}
