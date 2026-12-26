import { preparePortal, expect, test, type Page } from './portal.ts'
import { readFile } from 'node:fs/promises'

function library(page: Page) {
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  const upload = (buffer: Buffer) =>
    page
      .getByLabel('Theme JSON file')
      .setInputFiles({ name: 'test.json', mimeType: 'application/json', buffer })
  async function save(name: string) {
    await page.getByLabel('Theme name', { exact: true }).fill(name)
    await click('Save theme')
  }
  async function download(name: string) {
    const started = page.waitForEvent('download')
    await click(name)
    const file = await started
    expect(file.suggestedFilename()).toMatch(/\.json$/)
    return readFile(await file.path())
  }
  return { save, download, upload, click }
}
test('transfer a saved theme to another browser profile and preview it before applying', async ({
  page,
  browser,
  baseURL,
}) => {
  const source = library(page)
  await page.goto('/appearance')
  await source.click('Dark')
  await source.click('Ocean')
  await source.click('My themes')
  await source.save('Midnight')
  const buffer = await source.download('Export Midnight as JSON')
  const file = JSON.parse(buffer.toString())
  expect(file.version).toBe(1)
  expect(file.themes).toHaveLength(1)
  expect(file.themes[0].settings).not.toHaveProperty('privacy')
  const other = await browser.newPage({ baseURL, viewport: { width: 320, height: 850 } })
  try {
    const { click, upload } = library(other)
    await preparePortal(other)
    await other.goto('/appearance')
    await click('My themes')
    await upload(buffer)
    await expect(other.locator('html')).toHaveClass(/dark/)
    await expect(other.locator('.theme-transfer')).toContainText('Midnight')
    expect(
      await other.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320)
    await click('Cancel import')
    await expect(other.locator('html')).not.toHaveClass(/dark/)
    await expect(other.locator('article.saved-theme')).toHaveCount(0)
    await upload(buffer)
    await click('Import and apply')
    await expect(other.locator('article.saved-theme')).toContainText('Current')
    await other.reload()
    await expect(other.locator('html')).toHaveClass(/dark/)
    await expect(
      other.getByRole('button', { name: 'Ocean', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')
    await click('My themes')
    await expect(other.locator('article.saved-theme')).toContainText('Midnight')
  } finally {
    await other.close()
  }
})
test('review a collection, resolve duplicate names and leave the active theme unchanged', async ({
  page,
}) => {
  const { click, save, upload, download } = library(page)
  await page.goto('/appearance')
  await click('My themes')
  await save('Day')
  await click('Theme')
  await click('Dark')
  await click('My themes')
  await save('Night')
  const buffer = await download('Export all')
  await upload(buffer)
  const select = page.getByLabel('Preview imported theme')
  await select.selectOption({ label: 'Day (2)' })
  await expect(page.locator('html')).not.toHaveClass(/dark/)
  await click('Import all (2)')
  await expect(page.locator('html')).toHaveClass(/dark/)
  await expect(page.locator('article.saved-theme')).toHaveCount(4)
  await upload(buffer)
  await select.selectOption({ label: 'Day (3)' })
  await click('Import theme')
  await expect(page.locator('article.saved-theme')).toHaveCount(5)
  await expect(page.locator('html')).toHaveClass(/dark/)
  await upload(Buffer.from('bad data'))
  await expect(page.getByRole('alert')).toContainText('Invalid JSON')
  await upload(buffer)
  await select.selectOption({ label: 'Day (4)' })
  await click('Regional')
  await expect(page.locator('html')).toHaveClass(/dark/)
})
