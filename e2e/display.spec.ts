import { test, expect, type Page } from './portal.ts'

function controls(page: Page) {
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  const change = (name: string, value: string) =>
    page.getByRole('combobox', { name, exact: true }).selectOption(value)
  const toggle = (name: string) => page.getByRole('switch', { name, exact: true }).click()
  return { click, change, toggle }
}

test('regional formats update loan records and survive reload', async ({ page }) => {
  const { click, change } = controls(page)
  await page.goto('/appearance')
  await click('Regional')
  await change('Time zone', 'UTC')
  await change('Date format', 'YYYY-MM-DD')
  await change('Time format', '24-hour')
  await change('Currency label', 'INR')
  await change('Digit grouping', 'International')
  await change('Amount decimals', '2')
  await change('Weight decimals', '4')
  const sample = page.locator('.display-sample')
  await expect(sample).toContainText('INR 1,234,567.89')
  await expect(sample).toContainText('2026-04-21 · 09:42 UTC')
  await page.goto('/loans')
  await expect(page.locator('.ag-row [col-id=amount]').first()).toHaveText(
    'INR 82,500.00',
  )
  await expect(page.locator('.ag-row [col-id=weight]').first()).toContainText('18.3500')
  await click('GL-2048')
  await expect(page.getByRole('dialog')).toContainText('2026-01-08 · 05:30')
})

test('privacy can change on an open grid and in reports', async ({ page }) => {
  const { click, toggle } = controls(page)
  await page.goto('/appearance')
  await click('Privacy')
  await toggle('Privacy mode')
  await toggle('Phone numbers')
  await toggle('Customer names')
  await expect(page.getByRole('switch', { name: 'Loan amounts' })).toBeDisabled()
  await toggle('Customer names')
  await toggle('Phone numbers')
  await toggle('Gold weights')
  await expect(page.locator('.display-sample')).toContainText('•••••• 2018')
  await page.goto('/loans')
  const amount = page.locator('.ag-row [col-id=amount]').first()
  await expect(amount).toHaveText('••••••')
  await expect(page.locator('.ag-row').first()).not.toContainText('Ananya Rao')
  await page.keyboard.press('Alt+p')
  await expect(amount).toHaveText('₹82,500')
  await page.keyboard.press('Alt+p')
  await expect(amount).toHaveText('••••••')
  await click('Report view')
  await expect(page.getByRole('table')).not.toContainText('Ananya Rao')
  await expect(page.getByRole('table')).not.toContainText('₹')
})

test('preview, cancel, apply, rename and delete an independent theme', async ({
  page,
}) => {
  const { click, toggle } = controls(page)
  await page.goto('/appearance')
  await click('Dark')
  await click('My themes')
  const name = page.getByLabel('Theme name', { exact: true })
  await name.fill('Indigo night')
  await click('Save theme')
  await name.fill('indigo NIGHT')
  await click('Save theme')
  await expect(
    page.getByRole('status').filter({ hasText: 'already in use' }),
  ).toBeVisible()
  await click('Reset defaults')
  await click('Privacy')
  await toggle('Privacy mode')
  await click('My themes')
  await click('Preview Indigo night')
  await expect(page.locator('html')).toHaveClass(/dark/)
  await click('Cancel preview')
  await expect(page.locator('html')).not.toHaveClass(/dark/)
  await click('Preview Indigo night')
  await page.reload()
  await expect(page.locator('html')).not.toHaveClass(/dark/)
  await click('My themes')
  await click('Preview Indigo night')
  await click('Apply theme')
  await page.reload()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await expect(page.getByText('Privacy mode on', { exact: true })).toBeVisible()
  await click('My themes')
  await click('Rename Indigo night')
  await page.getByLabel('New theme name').fill('Night')
  await click('Confirm rename')
  await click('Reset defaults')
  await click('Update')
  await click('Confirm update')
  await expect(page.locator('.saved-theme')).toContainText('Current')
  await click('Delete Night')
  await click('Confirm delete')
  await expect(page.locator('.saved-theme')).toHaveCount(0)
})

test('all display categories fit a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/appearance')
  const { click } = controls(page)
  for (const name of ['Regional', 'Privacy', 'My themes']) {
    await click(name)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320)
    await expect(page.getByText('Live preview')).toBeVisible()
  }
})
