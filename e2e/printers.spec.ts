import { test, expect } from './portal.ts'
import { PDFDocument } from 'pdf-lib'

test('edits, moves and saves a bound receipt with matching browser and PDF output', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.print = () => {
      const sheet = document.querySelector('canvas')
      if (sheet) window.parent.document.body.dataset.printed = sheet.toDataURL()
    }
  })
  await page.goto('/printers')
  const add = page.getByRole('button', { name: 'Text', exact: true })
  await add.click()
  await page.getByLabel('Content', { exact: true }).fill('Keep this slip')
  const item = page.getByRole('button', { name: 'Edit Keep this slip' })
  const start = (await item.boundingBox())!
  await item.hover()
  await page.mouse.down()
  await page.mouse.move(start.x + start.width / 2 + 38, start.y - 28, { steps: 5 })
  await page.mouse.up()
  await expect
    .poll(async () => (await item.boundingBox())!.x)
    .toBeGreaterThan(start.x + 20)
  await page.getByRole('button', { name: 'Undo', exact: true }).click()
  expect((await item.boundingBox())!.x).toBeCloseTo(start.x)
  await page.getByRole('button', { name: 'Redo', exact: true }).click()
  await page.getByRole('button', { name: 'Save settings' }).click()
  await expect(page.getByText('Unsaved edits')).toBeHidden()
  await page.reload()
  await expect(item).toBeVisible()
  await page.getByLabel('Sample loan').selectOption({ index: 1 })
  await page.getByRole('button', { name: 'Preview', exact: true }).click()
  const dlg = page.getByRole('dialog', { name: 'Print preview' })
  await expect(dlg).toContainText('GL-2047')
  const download = page.waitForEvent('download')
  await dlg.getByRole('button', { name: 'PDF' }).click()
  const file = await download
  const chunks: Buffer[] = []
  for await (const part of await file.createReadStream()) chunks.push(part)
  const doc = await PDFDocument.load(Buffer.concat(chunks))
  const size = doc.getPage(0).getSize()
  expect((size.width * 25.4) / 72).toBeCloseTo(80)
  expect((size.height * 25.4) / 72).toBeCloseTo(120)
  const preview = await dlg
    .locator('canvas')
    .evaluate((el) => (el as HTMLCanvasElement).toDataURL())
  await dlg.getByRole('button', { name: 'Print', exact: true }).click()
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.body.dataset.printed ===
          document.querySelector<HTMLCanvasElement>('[role=dialog] canvas')?.toDataURL(),
      ),
    )
    .toBe(true)
  expect(preview.length).toBeGreaterThan(10000)
})

test('explains missing desktop printing and saves packet settings on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/printers')
  await page.getByLabel('Document type').selectOption('Packet label')
  await page.getByLabel('Paper size').selectOption('Thermal 58')
  await page.getByRole('button', { name: 'Printer settings' }).click()
  await page.getByRole('button', { name: 'Find printers' }).click()
  await expect(page.getByRole('alert')).toContainText('needs the desktop app')
  await page.getByRole('switch', { name: 'Enable printing' }).click()
  await page.getByRole('button', { name: 'Apply to design' }).click()
  await page.getByRole('button', { name: 'Save settings' }).click()
  await expect(page.getByText('Printing disabled')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  await page.goto('/customers')
  await page.getByRole('button', { name: 'Card view' }).click()
  await page.getByText('View loan GL-2048').click()
  await page.getByRole('button', { name: 'Print receipt or label' }).click()
  const dlg = page.getByRole('dialog', { name: 'Print preview' })
  await expect(dlg.getByRole('button', { name: 'Print', exact: true })).toBeEnabled()
  await dlg.getByLabel('Document type').selectOption('Packet label')
  await expect(dlg).toContainText('Printing is disabled')
})

test('keeps named designs separate from the active layout', async ({ page }) => {
  await page.goto('/printers')
  await page.getByLabel('Document type').selectOption('Packet label')
  await page.getByRole('button', { name: 'Templates', exact: true }).click()
  await page.getByLabel('Template name').fill('Counter copy')
  await page.getByRole('button', { name: 'Save a copy' }).click()
  await expect(page.getByText('Counter copy', { exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByLabel('Paper size').selectOption('A5')
  await page.getByRole('button', { name: 'Templates', exact: true }).click()
  await page.getByRole('button', { name: 'Load design' }).click()
  await expect(page.getByLabel('Width (mm)')).toHaveValue('60')
  await page.getByRole('button', { name: 'Undo', exact: true }).click()
  await expect(page.getByLabel('Width (mm)')).toHaveValue('148')
})

test('full screen, A4, field drop and multi-selection share a physical scale', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 940 })
  await page.goto('/printers')
  await page.getByRole('button', { name: 'Full screen', exact: true }).click()
  const sheet = page.locator('.print-sheet')
  await expect(page.getByLabel('Horizontal ruler in mm')).toBeVisible()
  const initial = (await sheet.boundingBox())!
  await page.getByLabel('Paper size').selectOption('A4')
  await expect(page.getByLabel('Width (mm)')).toHaveValue('210')
  await expect(page.getByLabel('Height (mm)')).toHaveValue('297')
  expect((await sheet.boundingBox())!.width / initial.width).toBeCloseTo(210 / 80)
  await page.getByRole('button', { name: 'Fit page' }).click()
  await page
    .getByRole('button', { name: 'Insert Status', exact: true })
    .dragTo(sheet, { targetPosition: { x: 225, y: 175 } })
  const status = page.getByRole('button', { name: 'Edit Status', exact: true })
  await expect(status).toBeVisible()
  const company = page.getByRole('button', { name: 'Edit Company', exact: true })
  await company.click({ modifiers: ['Shift'] })
  await expect(page.getByText('2 selected', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Align left', exact: true }).click()
  expect((await status.boundingBox())!.x).toBeCloseTo((await company.boundingBox())!.x)
  await page.getByRole('button', { name: 'Exit full screen' }).click()
  await page.getByRole('button', { name: 'Preview', exact: true }).click()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'PDF', exact: true }).click()
  const chunks: Buffer[] = []
  for await (const part of await (await download).createReadStream()) chunks.push(part)
  const doc = await PDFDocument.load(Buffer.concat(chunks))
  const size = doc.getPage(0).getSize()
  expect((size.width * 25.4) / 72).toBeCloseTo(210)
  expect((size.height * 25.4) / 72).toBeCloseTo(297)
})
test('relative Y follows a hidden field and survives saving', async ({ page }) => {
  await page.goto('/printers')
  const company = page.getByRole('button', { name: 'Edit Company', exact: true })
  const branch = page.getByRole('button', { name: 'Edit Branch', exact: true })
  const top = await company.evaluate((node) => (node as HTMLElement).offsetTop)
  await branch.click()
  const vertical = page.getByLabel('Vertical position')
  const id = await company.getAttribute('data-layer')
  await vertical.selectOption(id!)
  await page.getByLabel('Gap (mm)').fill('3')
  await page.getByLabel('Gap (mm)').press('Enter')
  const before = await branch.evaluate((node) => (node as HTMLElement).offsetTop)
  await company.click()
  await page.getByRole('button', { name: 'Hide element' }).click()
  expect(await branch.evaluate((node) => (node as HTMLElement).offsetTop)).toBeCloseTo(
    top,
  )
  expect(before).toBeGreaterThan(top)
  await page.getByRole('button', { name: 'Save settings' }).click()
  await page.reload()
  await branch.click()
  await expect(page.getByLabel('Gap (mm)')).toHaveValue('3')
})

test('draws a selection on empty paper and shows guides while moving it', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1400, height: 1000 })
  await page.goto('/printers')
  const sheet = page.locator('.print-sheet')
  const box = (await sheet.boundingBox())!
  const unit = box.width / 80
  await page.mouse.move(box.x + unit, box.y + unit)
  await page.mouse.down()
  await page.mouse.move(box.x + 75 * unit, box.y + 16 * unit, { steps: 6 })
  await page.mouse.up()
  await expect(page.getByText('3 selected', { exact: true })).toBeVisible()
  const logo = page.getByRole('button', { name: 'Edit Logo', exact: true })
  await logo.hover()
  await page.mouse.down()
  await page.mouse.move(box.x + 9.5 * unit, box.y + 13.5 * unit, { steps: 4 })
  await expect(page.locator('.studio-guide').first()).toBeVisible()
  await page.mouse.up()
  await page.getByRole('button', { name: 'Undo', exact: true }).click()
  await expect(page.getByText('Unsaved edits')).toBeHidden()
})

test('shows position edits while typing and undoes each field as one change', async ({
  page,
}) => {
  await page.goto('/printers')
  const logo = page.getByRole('button', { name: 'Edit Logo', exact: true })
  await logo.click()
  const x = page.getByLabel('X (mm)', { exact: true })
  const y = page.getByLabel('Y (mm)', { exact: true })
  const unit = (await page.locator('.print-sheet').boundingBox())!.width / 80
  const position = () =>
    logo.evaluate((node) => ({
      x: parseFloat((node as HTMLElement).style.left),
      y: parseFloat((node as HTMLElement).style.top),
    }))
  await x.fill('')
  await x.pressSequentially('23.5')
  await expect(x).toBeFocused()
  expect((await position()).x / unit).toBeCloseTo(23.5)
  await x.press('ArrowUp')
  expect((await position()).x / unit).toBeCloseTo(23.6)
  await page.getByRole('button', { name: 'Undo', exact: true }).click()
  expect((await position()).x / unit).toBeCloseTo(5)
  await y.fill('37.2')
  await expect(y).toBeFocused()
  expect((await position()).y / unit).toBeCloseTo(37.2)
  await y.press('Escape')
  expect((await position()).y / unit).toBeCloseTo(5)
  await expect(page.getByText('Unsaved edits')).toBeHidden()
  const company = page.getByRole('button', { name: 'Edit Company', exact: true })
  const originalWidth = (await company.boundingBox())!.width
  const width = page.getByLabel('Width (mm)', { exact: true })
  await width.fill('')
  await width.pressSequentially('210')
  expect((await page.locator('.print-sheet').boundingBox())!.width / unit).toBeCloseTo(
    210,
    1,
  )
  await expect(width).toBeFocused()
  expect((await company.boundingBox())!.width).toBeCloseTo(originalWidth)
})

test('linked Y and gap update each other without losing the anchor', async ({ page }) => {
  await page.goto('/printers')
  const branch = page.getByRole('button', { name: 'Edit Branch', exact: true })
  await branch.click()
  const companyId = await page
    .getByRole('button', { name: 'Edit Company', exact: true })
    .getAttribute('data-layer')
  const anchor = page.getByLabel('Vertical position')
  await anchor.selectOption(companyId!)
  const gap = page.getByLabel('Gap (mm)', { exact: true })
  const y = page.getByLabel('Y (mm)', { exact: true })
  await gap.fill('4')
  await expect(gap).toBeFocused()
  await expect(y).toHaveValue('15')
  await y.fill('19.5')
  await expect(y).toBeFocused()
  await expect(gap).toHaveValue('8.5')
  await expect(anchor).toHaveValue(companyId!)
  const top = await branch.evaluate((el) => parseFloat((el as HTMLElement).style.top))
  expect((top * 25.4) / 96).toBeCloseTo(19.5)
})

test('receipt mode collapses full sections and changes the print canvas', async ({
  page,
}) => {
  await page.goto('/printers')
  const modes = page.getByRole('group', { name: 'Receipt type' })
  const qr = page.getByRole('button', { name: 'Edit QR code' })
  const top = () =>
    qr.evaluate((node) => (parseFloat((node as HTMLElement).style.top) * 25.4) / 96)
  await modes.getByText('Weight', { exact: true }).click()
  await expect(page.getByRole('button', { name: 'Edit Loan amount' })).toHaveCount(0)
  expect(await top()).toBeCloseTo(68)
  await modes.getByText('Amount', { exact: true }).click()
  await expect(page.getByRole('button', { name: 'Edit Weight' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Edit Purity' })).toHaveCount(0)
  expect(await top()).toBeCloseTo(73)
  await page.getByRole('button', { name: 'Preview', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Print preview' })
  const picker = dialog.getByRole('group', { name: 'Receipt type' })
  await expect(picker.getByText('Amount', { exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  const shade = async (y: number) =>
    dialog.locator('canvas').evaluate((node, mm) => {
      const canvas = node as HTMLCanvasElement
      return canvas
        .getContext('2d')!
        .getImageData(
          Math.round(canvas.width / 2),
          Math.round((canvas.height * mm) / 120),
          1,
          1,
        ).data[0]
    }, y)
  await expect.poll(() => shade(57)).toBe(233)
  await picker.getByText('Weight', { exact: true }).click()
  await expect(dialog.getByRole('button', { name: 'PDF' })).toBeEnabled()
  expect(await shade(57)).toBe(255)
  await picker.getByText('Both', { exact: true }).click()
  await expect.poll(() => shade(69)).toBe(233)
})
test('creates a group rule and saves a separate element condition', async ({ page }) => {
  await page.goto('/printers')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Edit Company').click()
  await button('Edit Branch').click({ modifiers: ['Shift'] })
  await button('Create group').click()
  await button('Visibility rules').click()
  const dlg = page.getByRole('dialog', { name: 'Visibility rules' })
  await dlg.getByLabel('Group name').fill('Letterhead')
  await dlg
    .getByRole('combobox', { name: 'Visibility', exact: true })
    .selectOption('Conditional')
  await dlg.getByLabel('Field 1').selectOption('Receipt type')
  await dlg.getByLabel('Value 1').selectOption('Both')
  await dlg.getByRole('button', { name: 'Apply rules' }).click()
  await button('Edit Company').click()
  await button('Visibility rules').click()
  await dlg
    .getByRole('combobox', { name: 'Visibility', exact: true })
    .selectOption('Conditional')
  await dlg.getByLabel('Field 1').selectOption('Amount')
  await dlg.getByLabel('Operator 1').selectOption('Greater than')
  await dlg.getByLabel('Value 1').fill('100000')
  await dlg.getByRole('button', { name: 'Apply rules' }).click()
  await expect(button('Edit Company')).toHaveCount(0)
  await expect(button('Edit Branch')).toBeVisible()
  await button('Save settings').click()
  await page.reload()
  await page.getByLabel('Sample loan').selectOption({ index: 1 })
  await expect(button('Edit Company')).toBeVisible()
  await button('Amount').click()
  await expect(button('Edit Branch')).toHaveCount(0)
  await expect(button('Edit Company')).toHaveCount(0)
  await button('Layers').click()
  await button('Letterhead').click()
  await expect(button('Ungroup')).toBeVisible()
})

test('jewellery receipt follows sample rows, live spacing and stored links', async ({
  page,
}) => {
  await page.goto('/printers')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Templates').click()
  await button('Use jewellery receipt').click()
  await button('Edit Jewellery table').click()
  const height = page.getByLabel('H (mm)', { exact: true })
  await expect(height).toHaveValue('18')
  await page.getByLabel('Sample loan').selectOption({ index: 1 })
  await expect(height).toHaveValue('30')
  await page.getByLabel('Row height (mm)').fill('5')
  await expect(height).toHaveValue('25')
  await page.getByText('Show totals', { exact: true }).click()
  await expect(height).toHaveValue('20')
  await button('Edit Printed on').click()
  await expect(page.getByLabel('Row offset (mm)')).toHaveValue('0')
  await button('Save settings').click()
  await expect(page.getByText('Unsaved edits')).toBeHidden()
  await page.reload()
  await button('Edit QR code').click()
  await expect(page.getByLabel('Y (mm)', { exact: true })).toHaveValue('77')
  await page.getByLabel('Sample loan').selectOption({ index: 1 })
  await expect(page.getByLabel('Y (mm)', { exact: true })).toHaveValue('87')
  await button('Preview').click()
  await expect(
    page.getByRole('dialog').getByRole('button', { name: 'PDF' }),
  ).toBeEnabled()
})

test('custom visibility inputs update artwork without saving job values', async ({
  page,
}) => {
  await page.goto('/printers')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Edit Company').click()
  await button('Visibility rules').click()
  const dlg = page.getByRole('dialog', { name: 'Visibility rules' })
  await dlg
    .getByRole('combobox', { name: 'Visibility', exact: true })
    .selectOption('Conditional')
  await dlg.getByLabel('Action').selectOption('hide')
  await dlg.getByLabel('Field 1').selectOption('Custom input')
  await dlg.getByLabel('Input name').fill('Copy type')
  await dlg.getByLabel('Value 1').fill('Internal')
  await dlg.getByRole('button', { name: 'Apply rules' }).click()
  const copy = page.getByLabel('Copy type', { exact: true })
  await copy.fill('Internal')
  await expect(button('Edit Company')).toHaveCount(0)
  await button('Save settings').click()
  await expect(page.getByText('Unsaved edits')).toBeHidden()
  await button('Preview').click()
  const preview = page.getByRole('dialog', { name: 'Print preview' })
  const job = preview.getByLabel('Copy type', { exact: true })
  await expect(job).toHaveValue('Internal')
  await expect(preview.getByRole('button', { name: 'PDF' })).toBeEnabled()
  const picture = () =>
    preview.locator('canvas').evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())
  const internal = await picture()
  await job.fill('Customer')
  await expect.poll(async () => (await picture()) !== internal).toBe(true)
  await page.reload()
  await expect(copy).toHaveValue('')
  await expect(button('Edit Company')).toBeVisible()
  await copy.fill('internal')
  await expect(button('Edit Company')).toHaveCount(0)
})

test('configures dynamic columns and applies independent print rules', async ({
  page,
}) => {
  await page.goto('/printers')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Templates').click()
  await button('Use jewellery receipt').click()
  await button('Edit Jewellery table').click()
  await button('Edit columns').click()
  await page.getByLabel('Data source').selectOption('Payments')
  await page.getByLabel('Heading', { exact: true }).fill('Channel')
  await page.getByLabel('Width (parts)').fill('50')
  await page
    .getByRole('combobox', { name: 'Alignment', exact: true })
    .selectOption('center')
  await button('Move column down').click()
  await button('Add column').click()
  await page.getByLabel('Field key').fill('amount')
  await button('Remove column').click()
  await button('Move column up').click()
  await button('Column visibility').click()
  const rule = page.getByRole('dialog', { name: 'Visibility rules' })
  await rule
    .getByRole('combobox', { name: 'Visibility', exact: true })
    .selectOption('Conditional')
  await rule.getByLabel('Field 1').selectOption('Custom input')
  await rule.getByLabel('Input name').fill('Copy')
  await rule.getByLabel('Value 1').fill('Private')
  await rule.getByRole('button', { name: 'Apply rules' }).click()
  await expect(page.getByRole('table', { name: 'Table sample' })).not.toContainText(
    'Amount',
  )
  await button('Apply columns').click()
  await page.getByLabel('Copy', { exact: true }).fill('Private')
  await button('Save settings').click()
  await expect(page.getByText('Unsaved edits')).toBeHidden()
  await page.reload()
  await page.getByLabel('Copy', { exact: true }).fill('Private')
  await button('Edit Payments table').click()
  await button('Edit columns').click()
  const row = page.getByRole('table', { name: 'Table sample' }).getByRole('row').first()
  await expect(row.getByRole('cell')).toHaveText(['Reference', 'Amount', 'Channel'])
  await expect(row.getByText('Channel')).toHaveCSS('text-align', 'center')
  const widths = await row
    .getByRole('cell')
    .evaluateAll((cells) => cells.map((c) => c.getBoundingClientRect().width))
  expect(widths[2] / widths[1]).toBeCloseTo(2, 1)
})

test('paginates a receipt consistently in editor, preview, PDF and print', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.print = () => {
      const previews =
        window.parent.document.querySelectorAll<HTMLCanvasElement>('[role=dialog] canvas')
      const canvases = Array.from(document.querySelectorAll('canvas'))
      window.parent.document.body.dataset.sheets = String(
        canvases.length === 3 &&
          canvases.every((canvas, i) => canvas.toDataURL() === previews[i].toDataURL()),
      )
    }
  })
  await page.goto('/printers')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Templates').click()
  await button('Use jewellery receipt').click()
  await page.getByLabel('Sample loan').selectOption({ index: 3 })
  const picker = page.getByLabel('Editor page')
  await expect(picker.locator('option')).toHaveCount(3)
  await expect(button('Edit QR code')).toHaveCount(0)
  await picker.selectOption('1')
  await expect(button('Edit Company')).toHaveCount(0)
  await expect(button('Edit QR code')).toHaveCount(0)
  await picker.selectOption('2')
  await button('Edit QR code').click()
  await expect(page.getByLabel('Y (mm)', { exact: true })).toHaveValue('43')
  await page.getByLabel('Y (mm)', { exact: true }).fill('44')
  await expect(page.getByLabel('Gap (mm)', { exact: true })).toHaveValue('5')
  await button('Save settings').click()
  await expect(page.getByText('Unsaved edits')).toBeHidden()
  await button('Preview').click()
  const preview = page.getByRole('dialog', { name: 'Print preview' })
  await expect(preview.locator('canvas')).toHaveCount(3)
  const download = page.waitForEvent('download')
  await preview.getByRole('button', { name: 'PDF' }).click()
  const chunks: Buffer[] = []
  for await (const part of await (await download).createReadStream()) chunks.push(part)
  const doc = await PDFDocument.load(Buffer.concat(chunks))
  expect(doc.getPageCount()).toBe(3)
  for (const sheet of doc.getPages())
    expect((sheet.getHeight() * 25.4) / 72).toBeCloseTo(140)
  await preview.getByRole('button', { name: 'Print', exact: true }).click()
  await expect(page.locator('body')).toHaveAttribute('data-sheets', 'true')
})
