import { app } from 'electron'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Settings } from '../types/index.ts'

const file = () => join(app.getPath('userData'), 'desktop-settings.json')

export const settingsService = {
  read(): Settings {
    try {
      return JSON.parse(readFileSync(file(), 'utf8')) as Settings
    } catch {
      return {}
    }
  },
  save(change: Partial<Settings>) {
    writeFileSync(file(), JSON.stringify({ ...this.read(), ...change }, null, 2))
  },
}
