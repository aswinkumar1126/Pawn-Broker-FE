import { useEffect } from 'react'

/** Number keys open a section. Square brackets move to the previous or next customer. */
export function useProfileKeys(
  open: (index: number) => void,
  move: (step: number) => void,
) {
  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        document.querySelector('[role="dialog"],[role="menu"],[role="listbox"]') ||
        (event.target instanceof HTMLElement &&
          event.target.closest('input,textarea,select,[contenteditable=true]'))
      )
        return
      if (/^[0-9]$/.test(event.key)) open((Number(event.key) + 9) % 10)
      else if (event.key === '[') move(-1)
      else if (event.key === ']') move(1)
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [open, move])
}
