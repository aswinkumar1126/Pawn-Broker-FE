import { test, expect, type Page } from './portal.ts'
const tools = (page: Page) => ({
  click: (name: string) => page.getByRole('button', { name, exact: true }).click(),
  field: (label: string) => page.getByLabel(label, { exact: true }),
})
test('loan labels and repeated fields stay alongside their controls', async ({
  page,
}) => {
  await page.goto('/loans/new')
  await tools(page).click('Add jewellery')
  await tools(page).field('Payment mode').selectOption('Bank transfer')
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 850 })
    const fields = page.locator('.entry-fields .form-field:visible')
    const misaligned = await fields.evaluateAll((elements) =>
      elements
        .filter((el) => {
          const label = el.querySelector('label')!.getBoundingClientRect()
          const control = el.querySelector('.ui-field')!.getBoundingClientRect()
          return (
            label.right > control.left ||
            label.top >= control.bottom ||
            label.bottom <= control.top ||
            el.scrollWidth > el.clientWidth + 1
          )
        })
        .map((el) => el.textContent),
    )
    expect(await fields.count()).toBeGreaterThan(12)
    expect(misaligned).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
})
test('dynamic rows, conditional reference, draft recovery, changes and session decisions', async ({
  page,
}) => {
  const { click, field } = tools(page)
  await page.goto('/loans/new')
  await field('Gross weight').fill('23')
  await field('Gross weight').press('Enter')
  await expect(field('Deduction')).toBeFocused()
  await click('Add jewellery')
  await field('Gross weight').last().fill('3')
  await field('Payment mode').selectOption('Bank transfer')
  await click('Save and continue')
  await expect(page.getByText('Enter the payment reference.')).toBeVisible()
  await page.getByLabel(/Payment reference/).fill('TX-DEMO')
  await page.reload()
  await expect(field('Gross weight').last()).toHaveValue('3')
  await expect(page.getByLabel(/Payment reference/)).toHaveValue('TX-DEMO')
  await page.getByRole('button', { name: /Changes \(/ }).click()
  await expect(page.getByRole('dialog')).toContainText('19.500')
  await click('Back to form')
  await click('Save and continue')
  await expect(field('Form mode')).toHaveValue('Edit')
  await field('Form mode').selectOption('Approval')
  await expect(field('Gross weight').first()).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Approve example' })).toHaveCount(0)
  await field('Form mode').selectOption('Edit')
  await click('Save and new')
  await expect(field('Gross weight')).toHaveValue('')
  await field('Saved examples').selectOption({ index: 1 })
  await expect(field('Gross weight').first()).toHaveValue('23')
})
test('field layout, keyboard save, split, calculator and recent records', async ({
  page,
}) => {
  const { click, field } = tools(page)
  await page.goto('/loans/new')
  await click('Fields')
  await click('Move Gross weight down')
  await page.keyboard.press('Escape')
  await field('Deduction').fill('1')
  await field('Deduction').press('Enter')
  await expect(field('Gross weight')).toBeFocused()
  await field('Gross weight').press('Control+s')
  await expect(field('Form mode')).toHaveValue('Edit')
  await click('Split workspace')
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Loan register', exact: true })
    .click()
  await field('Pane width').press('ArrowLeft')
  await expect(field('Pane width')).toHaveValue('49')
  await expect(page.locator('.pane-active')).toContainText('Jewellery details')
  await expect(page.locator('.pane-side')).toContainText('GL-2048')
  await click('Financial calculator')
  await field('Principal').fill('82500')
  await field('Monthly rate (%)').fill('1.5')
  await field('Months').fill('3')
  await expect(page.locator('section[role=dialog] output')).toContainText('3,712.50')
  await click('Close panel')
  await click('GL-2048')
  await page.getByRole('dialog').waitFor()
  await page.keyboard.press('Escape')
  await click('Exit split view')
  await click('Recent records')
  await expect(page.getByRole('dialog')).toContainText('GL-2048')
  await click('Clear recent records')
  await expect(page.getByRole('dialog')).not.toContainText('GL-2048')
})
test('manual and idle privacy screen protects the workspace across reload', async ({
  page,
}) => {
  const { click } = tools(page)
  await page.clock.install()
  await page.goto('/loans/new')
  await click('Session lock')
  await page.locator('[name=pin]').fill('465870')
  await page.locator('[name=repeat]').fill('465870')
  await page.getByLabel('Lock after inactivity').selectOption('1 min')
  await click('Enable session lock')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await click('Session lock')
  await click('Lock now')
  await expect(page.locator('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.reload()
  await page.locator('dialog [name=pin]').fill('000000')
  await click('Unlock')
  await expect(page.locator('dialog')).toContainText('Incorrect PIN')
  await page.locator('dialog [name=pin]').fill('465870')
  await click('Unlock')
  await expect(page.locator('dialog')).toHaveCount(0)
  await click('Fields')
  await page.clock.fastForward(62000)
  await expect(page.locator('dialog')).toBeVisible()
  await page.locator('dialog [name=pin]').fill('465870')
  await page.locator('dialog button[type=submit]').click()
  await expect(page.locator('dialog')).toHaveCount(0)
})

test('duplicate customer and payment detection, discard clears recovered edits', async ({
  page,
}) => {
  const { click, field } = tools(page)
  await page.goto('/loans/new')
  await click('Choose Customer')
  await click('Add new')
  await page.getByRole('textbox', { name: 'Customer name' }).fill('Ananya Rao')
  await page.getByLabel('Mobile number').fill('9999994812')
  await click('Add customer')
  await expect(page.getByText(/This customer already exists/)).toBeVisible()
  await page.keyboard.press('Escape')
  await field('Payment mode').selectOption('UPI')
  await page.getByLabel(/Payment reference/).fill('Ref01')
  await click('Save and continue')
  await expect(field('Form mode')).toHaveValue('Edit')
  await click('Reset example')
  await click('Reset')
  await field('Payment mode').selectOption('UPI')
  await page.getByLabel(/Payment reference/).fill('ref01')
  await click('Save and continue')
  await expect(page.getByText(/payment reference already exists/)).toBeVisible()
  await click('Close New gold loan tab')
  await click('Discard edits')
  await page.waitForURL('**/')
  await page.goto('/loans/new')
  await expect(field('Payment mode')).toHaveValue('Cash')
})
