import { join } from 'node:path'

const root = join(import.meta.dirname, '../..')

export const appConfig = {
  title: 'Pawn Broker',
  scheme: 'app',
  host: 'pawn',
  origin: 'app://pawn',
  printPath: '/__print/',
  // Set by scripts/dev.mjs. The app then shows Vite's live screens instead of dist.
  devServer: process.env.PAWN_DEV_SERVER,
  paths: {
    screens: join(root, 'dist'),
    preload: join(import.meta.dirname, '../preload/index.cjs'),
    server: join(root, 'desktop.config.json'),
  },
  window: { width: 1366, height: 820, minWidth: 960, minHeight: 600 },
}
