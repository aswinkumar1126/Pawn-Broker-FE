import { create } from 'zustand'
import { loadLocal, saveLocal, type SavedTheme } from '../api/local-settings'

type Library = {
  themes: SavedTheme[]
  replace: (items: SavedTheme[]) => boolean
}
export const useSavedThemes = create<Library>((set) => ({
  themes: loadLocal('themes') ?? [],
  replace(themes) {
    if (!saveLocal('themes', themes)) return false
    set({ themes })
    return true
  },
}))
