import { create } from 'zustand'
import { loadLocal, saveLocal } from '../api/local-settings'
import { displayDefaults, type DisplaySettings } from '../constants/display'
import { makeDisplay } from '../content/display'

type DisplayStore = {
  settings: DisplaySettings
  format: ReturnType<typeof makeDisplay>
  persistent: boolean
  change: (patch: Partial<DisplaySettings>) => void
}
const initial = loadLocal('display') ?? displayDefaults
if (!initial.names && !initial.phones && !initial.amounts && !initial.weights)
  initial.amounts = true
export const useDisplaySettings = create<DisplayStore>((set, get) => ({
  settings: initial,
  format: makeDisplay(initial),
  persistent: true,
  change(patch) {
    const settings = { ...get().settings, ...patch }
    set({
      settings,
      format: makeDisplay(settings),
      persistent: saveLocal('display', settings),
    })
  },
}))
export function useDisplay() {
  return useDisplaySettings((state) => state.format)
}
export function togglePrivacy() {
  const { change, settings } = useDisplaySettings.getState()
  change({ privacy: !settings.privacy })
}
