import { test, expect } from './portal.ts'

test.beforeEach(async ({ page }) => {
  await page.goto('/components')
  await page.getByRole('tab', { name: 'Overlays' }).click()
})

test('moves notes and keeps them available while reviewing a loan', async ({ page }) => {
  await page.getByRole('button', { name: 'Open notes' }).click()
  const handle = page.getByRole('button', { name: /Move Notes/ })
  const before = await handle.boundingBox()
  await handle.press('ArrowLeft')
  await expect.poll(async () => (await handle.boundingBox())?.x).toBeLessThan(before!.x)
  await handle.hover()
  await page.mouse.down()
  await page.mouse.move(before!.x + 40, before!.y - 80, { steps: 5 })
  await page.mouse.up()
  await expect.poll(async () => (await handle.boundingBox())?.y).toBeLessThan(before!.y)
  const notes = page.getByLabel('Loan notes')
  await notes.fill('Check packet')
  await page.getByRole('button', { name: 'Minimize panel' }).click()
  await expect(notes).toBeHidden()
  await page.getByRole('button', { name: 'Review loan' }).click()
  await expect(
    page
      .getByRole('dialog', { name: /Loan details/ })
      .getByText('Check packet', { exact: true }),
  ).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Restore panel' }).click()
  await expect(notes).toHaveValue('Check packet')
  await handle.press('Escape')
  await expect(handle).toBeHidden()
})

test('opens hover card, updates popover and navigates menu on a narrow screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.getByRole('button', { name: 'Ananya Rao', exact: true }).hover()
  await expect(page.getByRole('dialog', { name: 'Customer details' })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Edit summary' }).click()
  await page.getByRole('switch', { name: 'Show weight' }).click()
  await expect(
    page
      .getByRole('tabpanel', { name: 'Overlays' })
      .getByText('18.350 gm', { exact: true }),
  ).toBeHidden()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Loan actions' }).press('ArrowDown')
  await page.getByRole('menuitem', { name: 'Open receipt' }).click()
  await expect(page.getByText('Sample only · GL-2048')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
})
