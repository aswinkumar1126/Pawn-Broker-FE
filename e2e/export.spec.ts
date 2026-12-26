import { test, expect } from './portal.ts'
import { PDFDocument } from 'pdf-lib'
import { unzipSync, strFromU8 } from 'fflate'
import { readFile } from 'node:fs/promises'

test('exports the full register to A4 PDF and a numeric Excel workbook', async ({
  page,
}, info) => {
  await page.goto('/loans')
  await page.getByRole('button', { name: 'Report view' }).click()
  const dialog = page.getByRole('dialog')
  const start = page.getByRole('button', { name: 'Export', exact: true })
  await start.click()
  await expect(dialog.getByText('Grand total')).toBeVisible()
  await expect(dialog.getByText('GL-2037')).toBeVisible()
  await dialog.getByLabel('Report title').fill('Branch review')
  await dialog.getByRole('button', { name: 'Portrait' }).click()
  const pdfDownload = page.waitForEvent('download')
  await dialog.getByRole('button', { name: 'Download PDF' }).click()
  const pdf = await pdfDownload
  await pdf.saveAs(info.outputPath('register.pdf'))
  const doc = await PDFDocument.load(await readFile(await pdf.path()))
  expect(doc.getTitle()).toBe('Branch review')
  const size = doc.getPage(0).getSize()
  expect(size.width).toBeLessThan(size.height)
  await start.click()
  await dialog.getByLabel('Report title').fill('Branch review')
  await dialog.getByRole('checkbox', { name: 'Packet' }).uncheck()
  const xlsxDownload = page.waitForEvent('download')
  await dialog.getByRole('button', { name: 'Excel' }).click()
  const xlsx = await xlsxDownload
  await xlsx.saveAs(info.outputPath('register.xlsx'))
  const archive = unzipSync(await readFile(await xlsx.path()))
  const sheet = strFromU8(archive['xl/worksheets/sheet1.xml'])
  const strings = strFromU8(archive['xl/sharedStrings.xml'])
  expect(strings).toContain('Branch review')
  expect(strings).toContain('Grand total')
  expect(strings).toContain('GL-2037')
  expect(strings).not.toContain('PK-680')
  expect(sheet).toContain('<v>938000</v>')
  expect(sheet).toContain('<v>206.925</v>')
})

test('print sends only the selected, filtered report to the browser', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.print = () => {
      window.parent.document.body.dataset.printed = document.body.innerText
    }
  })
  await page.goto('/loans')
  await page.getByPlaceholder('Search loans, customers or packets').fill('PK-680')
  await expect(page.getByText('1 result', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Export', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Report title').fill('Branch review')
  await dialog.getByRole('checkbox', { name: 'Packet' }).uncheck()
  await dialog.getByRole('button', { name: 'Print', exact: true }).click()
  await expect(page.locator('body')).toHaveAttribute('data-printed', /GL-2048/)
  const content = await page.locator('body').getAttribute('data-printed')
  expect(content).toContain('Branch review')
  expect(content).not.toMatch(/GL-2047|PK-680|Dashboard/)
})

test('mobile export follows the active branch, theme and grid search', async ({
  page,
}) => {
  await page.goto('/customers')
  await page.getByRole('button', { name: /Select branch/ }).click()
  await page.getByRole('menuitem', { name: 'Anna Nagar' }).click()
  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await page.setViewportSize({ width: 360, height: 780 })
  await page.getByPlaceholder('Search by name, customer ID or phone ending').fill('Kavya')
  await expect(page.getByRole('grid')).toContainText('Kavya Ravi')
  await page.getByRole('button', { name: 'Export', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText('Kavya Ravi')).toBeVisible()
  await expect(dialog.getByText(/Anna Nagar Branch.*matching/)).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Download PDF' })).toBeInViewport()
  await expect(dialog.locator('tbody tr')).toHaveCount(1)
})

test('preview options, CSV and remembered preferences agree', async ({ page }) => {
  await page.goto('/loans')
  await page.getByRole('button', { name: 'Report view' }).click()
  const open = page.getByRole('button', { name: 'Export', exact: true })
  await open.click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Report title').fill(' ')
  await expect(dialog.getByRole('button', { name: 'Excel' })).toBeDisabled()
  await dialog.getByLabel('Report title').fill('Month end')
  await dialog.getByLabel('Prepared by').uncheck()
  await dialog.getByLabel('Remember these choices').check()
  await dialog.getByLabel('Font size').selectOption('large')
  await dialog.getByLabel('Packet', { exact: true }).uncheck()
  await expect(dialog.getByText('Month end')).toHaveCount(2)
  const pending = page.waitForEvent('download')
  await dialog.getByRole('button', { name: 'Export CSV' }).click()
  const file = await pending
  const text = await readFile(await file.path(), 'utf8')
  expect(text).toContain('Month end')
  expect(text).toContain('Grand total')
  expect(text).toContain('Active subtotal')
  expect(text).not.toMatch(/PK-680|Prepared by/)
  await open.click()
  await expect(dialog.getByLabel('Font size')).toHaveValue('large')
  await expect(dialog.getByLabel('Packet', { exact: true })).not.toBeChecked()
  await expect(dialog.getByLabel('Report title')).toHaveValue('Loan register')
})

test('footer follows the table and remembers an optional fixed position', async ({
  page,
}) => {
  await page.goto('/loans')
  const open = page.getByRole('button', { name: 'Export', exact: true })
  await open.click()
  const dialog = page.getByRole('dialog')
  const placement = dialog.getByLabel('Footer below table')
  await expect(placement).toBeChecked()
  await expect(dialog.getByLabel('Remember these choices')).toBeChecked()
  await expect(dialog.getByLabel('Font size')).toHaveValue('medium')
  const positions = () =>
    dialog.locator('.proof-footer').evaluate((footer) => {
      const rect = footer.getBoundingClientRect()
      const center = footer.children[1].getBoundingClientRect()
      const table = footer.previousElementSibling!.getBoundingClientRect()
      return {
        gap: rect.top - table.bottom,
        offset: Math.abs(center.left + center.width / 2 - rect.left - rect.width / 2),
      }
    })
  const initial = await positions()
  expect(initial.gap).toBeGreaterThanOrEqual(0)
  expect(initial.gap).toBeLessThan(10)
  await dialog.getByLabel('Prepared by').uncheck()
  expect((await positions()).offset).toBeLessThan(1)
  await placement.uncheck()
  expect((await positions()).gap).toBeGreaterThan(40)
  await page.keyboard.press('Escape')
  await page.reload()
  await open.click()
  await expect(placement).not.toBeChecked()
  await dialog.getByLabel('Remember these choices').uncheck()
  await page.keyboard.press('Escape')
  await open.click()
  await expect(placement).toBeChecked()
  await expect(dialog.getByLabel('Remember these choices')).not.toBeChecked()
})

test('range export limits columns and rows, and protects standard and grid summaries', async ({
  page,
}) => {
  await page.goto('/loans')
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await click('Range')
  await page.locator('.ag-row [col-id=weight]').first().click()
  await page.keyboard.press('Shift+ArrowRight')
  await page.keyboard.press('Shift+ArrowDown')
  await click('Export range')
  const preview = page.locator('.export-paper')
  await expect(preview.locator('tbody tr')).toHaveCount(2)
  await expect(preview.locator('tbody td')).toHaveCount(4)
  await expect(preview).toContainText('2,02,500.00')
  await expect(preview).not.toContainText('GL-2048')
  await page.getByLabel('Amount summary').selectOption('Average')
  await expect(preview).toContainText('Average Amount   1,01,250.00')
  await page.getByLabel('Amount summary').selectOption('Sum')
  const download = page.waitForEvent('download')
  await click('Export CSV')
  const text = await readFile(await (await download).path(), 'utf8')
  expect(text).toContain('2,02,500.00')
  expect(text).not.toContain('Ananya')
  await page.keyboard.press('Alt+p')
  await expect(page.locator('.ag-row [col-id=amount]').first()).toHaveText(/\u2022/)
  await click('Export')
  await expect(preview).not.toContainText(/Ananya|82,500|9,38,000/)
  await expect(preview).toContainText(/\u2022/)
  await page.getByLabel('Export scope').selectOption('page')
  await expect(preview.locator('tbody tr')).toHaveCount(10)
  await page.getByLabel('Export scope').selectOption('grid')
  await expect(preview.locator('tbody tr')).toHaveCount(12)
  await expect(preview).not.toContainText(/Ananya|82,500|9,38,000/)
  const excel = page.waitForEvent('download')
  await click('Excel')
  const archive = unzipSync(await readFile(await (await excel).path()))
  expect(strFromU8(archive['xl/sharedStrings.xml'])).not.toMatch(/Ananya|82,500|9,38,000/)
  expect(strFromU8(archive['xl/worksheets/sheet1.xml'])).not.toContain('<v>82500</v>')
})
