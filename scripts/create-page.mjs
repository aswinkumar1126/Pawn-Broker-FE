import { pageSections } from './page-structure.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const [feature, page] = process.argv.slice(2)
const validName = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/

if (![feature, page].every((name) => name && validName.test(name))) {
  throw new Error('Usage: npm run page -- <feature> <page-name> (lowercase kebab-case)')
}

const root = fileURLToPath(new URL('../src/features/', import.meta.url))
const folder = resolve(root, feature, 'pages', page)
const name =
  page
    .split('-')
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join('') + 'Page'

await mkdir(resolve(folder, '..'), { recursive: true })
// Creating the page exclusively protects existing work from repeat runs.
await mkdir(folder)

for (const section of pageSections) {
  const path = resolve(folder, section)
  await mkdir(path)
  await writeFile(resolve(path, '.gitkeep'), '')
}

await writeFile(
  resolve(folder, name + '.tsx'),
  [
    `export function ${name}() {`,
    `  return <h1>${name.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/ Page$/, '')}</h1>`,
    '}',
    '',
  ].join('\n'),
)

console.log(`Created ${folder}. Register ${name} in src/app/router.tsx when ready.`)
