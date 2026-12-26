import { readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pageSections } from './page-structure.mjs'

const root = fileURLToPath(new URL('../src/features/', import.meta.url))

async function directories(path) {
  const entries = await readdir(path, { withFileTypes: true })
  return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name)
}

for (const feature of await directories(root)) {
  const folder = join(root, feature)
  if (!(await directories(folder)).includes('pages')) continue

  const pages = join(folder, 'pages')
  for (const page of await directories(pages)) {
    const path = join(pages, page)
    const actual = await directories(path)
    const missing = pageSections.filter((section) => !actual.includes(section))
    if (missing.length) {
      console.error(`${path} is missing ${missing.join(', ')}`)
      process.exitCode = 1
    }
  }
}
