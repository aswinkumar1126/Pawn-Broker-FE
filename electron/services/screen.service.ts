import { net } from 'electron'
import { existsSync, statSync } from 'node:fs'
import { join, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { appConfig } from '../config/app.config.ts'

const { devServer, paths } = appConfig

export const screenService = {
  isBuilt: () => Boolean(devServer) || existsSync(join(paths.screens, 'index.html')),
  async load(url: URL, accept = '*/*') {
    if (devServer) {
      // Vite uses accept to choose between a page, a style sheet and a script.
      return net.fetch(devServer + url.pathname + url.search, { headers: { accept } })
    }

    const file = resolve(paths.screens, '.' + decodeURIComponent(url.pathname))
    const found =
      file.startsWith(paths.screens + sep) && existsSync(file) && statSync(file).isFile()
    if (!found && url.pathname.startsWith('/assets/')) return undefined
    // Application routes such as /loans/new are all served by index.html.
    return net.fetch(pathToFileURL(found ? file : join(paths.screens, 'index.html')).href)
  },
}
