import { Dialog } from '@base-ui/react/dialog'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from './button'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  children: ReactNode
  command?: boolean
  wide?: boolean
  drawer?: boolean
}

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  command,
  wide,
  drawer,
}: Props) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={onOpenChange}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/45 backdrop-blur-xs" />
        <Dialog.Popup
          className={cn(
            'fixed z-50 w-full max-w-md overflow-y-auto bg-card p-6 shadow-xl outline-none',
            command && 'workspace-command',
            wide && 'max-w-[1240px] p-4 sm:p-6',
            drawer
              ? 'inset-y-0 right-0'
              : 'top-1/2 left-1/2 max-h-[90dvh] w-[92%] -translate-1/2 rounded-2xl',
          )}
        >
          <div className="mb-4 flex items-center justify-between">
            <Dialog.Title className="text-lg">{title}</Dialog.Title>
            <Dialog.Close
              aria-label="Close"
              className="rounded-md p-2 hover:bg-muted"
            >
              <X size={17} />
            </Dialog.Close>
          </div>
          {description && (
            <Dialog.Description className="mb-5 text-muted-foreground">
              {description}
            </Dialog.Description>
          )}
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export function Drawer(props: Omit<Props, 'drawer'>) {
  return (
    <Modal
      {...props}
      drawer
    />
  )
}

export function ConfirmDialog({
  onConfirm,
  confirmLabel = 'Confirm',
  ...props
}: Omit<Props, 'drawer' | 'children'> & {
  onConfirm: () => void
  confirmLabel?: string
}) {
  return (
    <Modal {...props}>
      <div className="flex justify-end gap-2">
        <Button
          variant="outline"
          onClick={() => props.onOpenChange(false)}
        >
          Cancel
        </Button>
        <Button
          variant="danger"
          onClick={() => {
            onConfirm()
            props.onOpenChange(false)
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
