import { test, expect } from './portal.ts'
test('register uses matching rows for CSV, reports and record details', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error' || message.text().includes('AG Grid:'))
      errors.push(message.text())
  })
  await page.goto('/loans')
  await expect(page.getByText('12 results')).toBeVisible()
  await page.getByPlaceholder('Search loans, customers or packets').fill('PK-680')
  await expect(page.getByText('1 result')).toBeVisible()
  await page.getByRole('button', { name: 'Report view' }).click()
  const table = page.getByRole('table', { name: 'Loans by status' })
  await expect(table.getByRole('row', { name: /Grand total/ })).toContainText('82,500')
  const pending = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export', exact: true }).click()
  await page.getByRole('button', { name: 'Export CSV' }).click()
  const file = await pending
  const stream = await file.createReadStream()
  const chunks: Buffer[] = []
  for await (const chunk of stream) chunks.push(chunk)
  const csv = Buffer.concat(chunks).toString()
  expect(csv).toContain('GL-2048')
  expect(csv).not.toContain('GL-2047')
  await table.getByRole('row', { name: /GL-2048/ }).press('Enter')
  await expect(page.getByRole('dialog')).toContainText('Ananya Rao')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page.getByText('12 results')).toBeVisible()
  await page.getByRole('button', { name: 'Grid view' }).click()
  await expect(page.getByRole('grid')).toBeVisible()
  expect(errors).toEqual([])
})
test('quick mode toggle and customer views work together', async ({ page }) => {
  await page.goto('/customers')
  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.getByPlaceholder('Search by name, customer ID or phone ending').fill('4812')
  await expect(page.getByRole('grid')).toContainText('Ananya Rao')
  await page.getByRole('button', { name: 'Card view' }).click()
  await expect(page.getByText('View loan GL-2048')).toBeVisible()
  await page.getByRole('button', { name: 'Switch to light mode' }).click()
  await expect(page.locator('html')).not.toHaveClass(/dark/)
})

test('nested loan navigation and activity reflect the selected record', async ({
  page,
}) => {
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Main navigation' })
  const toggle = nav.getByRole('button', { name: 'Loan register subpages' })
  await toggle.click()
  await expect(nav.getByRole('link', { name: /Overdue loans/ })).toHaveCount(0)
  await toggle.click()
  await nav.getByRole('link', { name: /Overdue loans/ }).click()
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText(
    'Loan register',
  )
  await page.getByRole('button', { name: 'GL-2045', exact: true }).click()
  const activity = page.getByRole('dialog').getByRole('list')
  await expect(activity.getByRole('listitem')).toHaveCount(4)
  await expect(activity.getByRole('listitem').first()).toContainText('Marked overdue')
})

test('mobile verification stays separate from KYC and respects motion preferences', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/customers')
  await page.getByRole('button', { name: 'Card view' }).click()
  const customer = page.getByRole('article').filter({ hasText: 'Ananya Rao' })
  const badge = customer
    .locator('[data-mode="verified"]')
    .filter({ hasText: 'Mobile verified' })
  await expect(badge.locator('svg')).toBeVisible()
  const animation = () =>
    badge.evaluate((element) => getComputedStyle(element, '::after').animationName)
  await expect.poll(animation).toBe('status-gleam')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(animation).toBe('none')
  const failed = page.getByRole('article').filter({ hasText: 'Nisha Das' })
  await expect(failed.getByText('KYC Verified')).toBeVisible()
  await expect(failed.locator('[data-mode="error"]')).toHaveText(
    'Mobile verification failed',
  )
  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await customer.getByRole('button').click()
  await expect(page.getByRole('dialog').getByText('Mobile verified')).toBeVisible()
})
