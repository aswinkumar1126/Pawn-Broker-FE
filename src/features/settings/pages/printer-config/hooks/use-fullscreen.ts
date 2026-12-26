import { useEffect, useState } from 'react'

export function useFullscreen() {
  const [full, setFull] = useState(false)
  useEffect(() => {
    if (!full) return
    const root = document.documentElement
    function changed() {
      if (!document.fullscreenElement) setFull(false)
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !document.querySelector('[role=dialog]'))
        setFull(false)
    }
    document.addEventListener('fullscreenchange', changed)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('fullscreenchange', changed)
      document.removeEventListener('keydown', escape)
      if (document.fullscreenElement === root)
        void document.exitFullscreen().catch(() => {})
    }
  }, [full])
  function toggle() {
    if (!full && document.fullscreenEnabled) {
      // Keep dialogs and menus portalled to the body visible in full screen.
      void document.documentElement.requestFullscreen().catch(() => {})
    }
    setFull(!full)
  }
  return { full, toggle }
}
