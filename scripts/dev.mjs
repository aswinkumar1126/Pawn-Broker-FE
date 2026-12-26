// Opens the desktop app on Vite's live screens. Screen edits appear at once.
// Restart this command after editing files in electron/.
import { spawn, spawnSync } from 'node:child_process'
import electron from 'electron'
import { createServer } from 'vite'
import { connectWeb } from './sync-web.mjs'

const compiled = spawnSync('npm run compile', { shell: true, stdio: 'inherit' })
if (compiled.status) process.exit(compiled.status)

const stopSync = await connectWeb(true)
const server = await createServer()
await server.listen()

const { port } = server.httpServer.address()
const app = spawn(electron, ['.', ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: { ...process.env, PAWN_DEV_SERVER: `http://localhost:${port}` },
})
app.on('exit', async (code) => {
  stopSync?.()
  await server.close()
  process.exit(code ?? 0)
})
