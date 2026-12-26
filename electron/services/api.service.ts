import { net } from 'electron'
import { readFileSync } from 'node:fs'
import { appConfig } from '../config/app.config.ts'

let server: string | undefined

function serverUrl() {
  if (server === undefined) {
    const { apiUrl } = JSON.parse(readFileSync(appConfig.paths.server, 'utf8')) as {
      apiUrl: string
    }
    if (!apiUrl) return ''
    const url = new URL(apiUrl)
    const local =
      url.protocol === 'http:' &&
      ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    if ((!local && url.protocol !== 'https:') || url.username || url.password) {
      throw new Error('Use an HTTPS or local development API address.')
    }
    server = apiUrl.replace(/\/+$/, '')
  }
  return server
}

export const apiService = {
  isConfigured: () => Boolean(serverUrl()),
  send(request: Request, path: string) {
    const headers = new Headers(request.headers)
    for (const name of ['host', 'origin', 'referer']) headers.delete(name)
    return net.fetch(serverUrl() + path, {
      method: request.method,
      redirect: 'error',
      headers,
      body: request.body,
      credentials: 'include',
      signal: request.signal,
      ...(request.body ? { duplex: 'half' } : {}),
    })
  },
}
