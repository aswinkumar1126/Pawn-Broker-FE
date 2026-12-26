import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export async function connectWeb(watch = false) {
  const web = resolve(import.meta.dirname, '../../pawn-broker-web')
  const script = resolve(web, 'scripts/desktop-sync.mjs')
  if (!existsSync(script)) {
    console.log('[desktop] Using standalone screens')
    return
  }
  const sync = await import(pathToFileURL(script).href)
  if (watch) return sync.watchDesktop(web)
  const result = await sync.syncDesktop(web)
  console.log('[desktop] Checked ' + result.tracked + ' shared files')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await connectWeb()
