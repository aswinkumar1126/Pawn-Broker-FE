import { useLayoutEffect, useRef, useState } from 'react'
import { LockKeyhole } from 'lucide-react'
import { Modal } from '@/components/ui/overlay'
import { TextField, SelectField } from '@/components/form/fields'
import { Button } from '@/components/ui/button'
import { operator } from '@/app/demo'
import { delays } from '../constants/options'
import type { useLock } from '../hooks/use-lock'

export function ScreenLock({
  controller,
  close,
}: {
  controller: ReturnType<typeof useLock>
  close: () => void
}) {
  const { state, configure, verify, lock } = controller
  const locked = state?.locked
  const ref = useRef<HTMLDialogElement>(null)
  const [minutes, delay] = useState(5)
  const [error, warn] = useState('')
  const [busy, wait] = useState(false)
  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [locked])
  const form = (
    <form
      className="grid gap-4 text-sm"
      onSubmit={async (e) => {
        e.preventDefault()
        if (busy) return
        const data = new FormData(e.currentTarget)
        const pin = String(data.get('pin'))
        wait(true)
        try {
          if (!state) {
            if (pin !== data.get('repeat')) throw Error('PINs do not match.')
            await configure(pin, minutes)
          } else await verify(pin, !locked)
          close()
        } catch (error) {
          warn(error instanceof Error ? error.message : 'Unable to update lock.')
        } finally {
          wait(false)
        }
      }}
    >
      {!locked && (
        <p className="text-xs text-muted-foreground">
          Local privacy screen for this browser tab. Use a temporary demo PIN. Closing the
          tab ends this session.
        </p>
      )}
      {state && !locked && (
        <>
          <Button
            type="button"
            onClick={() => {
              close()
              lock()
            }}
          >
            Lock now
          </Button>
          <p>
            Auto-lock after {state.minutes} min of inactivity. Enter your PIN to disable.
          </p>
        </>
      )}
      <TextField
        required
        type="password"
        name="pin"
        label={state ? 'Session PIN' : 'New session PIN'}
        minLength={6}
        maxLength={6}
        pattern="[0-9]{6}"
        autoComplete="off"
        inputMode="numeric"
        hint="6 digits"
      />
      {!state && (
        <>
          <TextField
            required
            type="password"
            name="repeat"
            label="Confirm PIN"
            minLength={6}
            maxLength={6}
            pattern="[0-9]{6}"
            autoComplete="off"
            inputMode="numeric"
          />
          <SelectField
            label="Lock after inactivity"
            options={delays.map((n) => n + ' min')}
            value={minutes + ' min'}
            onChange={(e) => delay(parseInt(e.target.value))}
          />
        </>
      )}
      {error && (
        <p
          role="alert"
          className="text-destructive"
        >
          {error}
        </p>
      )}
      <Button
        loading={busy}
        type="submit"
      >
        {locked ? 'Unlock' : state ? 'Disable lock' : 'Enable session lock'}
      </Button>
    </form>
  )
  return locked ? (
    <dialog
      ref={ref}
      role="dialog"
      aria-label="Session locked"
      className="session-shield"
      onCancel={(e) => e.preventDefault()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <div className="m-auto w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-xl">
        <LockKeyhole className="mb-4 text-brand-ink" />
        <h2 className="text-lg">Session locked</h2>
        <p className="mb-5 text-sm text-muted-foreground">
          {operator.name} · {operator.role}
        </p>
        {form}
      </div>
    </dialog>
  ) : (
    <Modal
      open
      title="Session lock"
      onOpenChange={(v) => {
        if (!v) close()
      }}
    >
      {form}
    </Modal>
  )
}
