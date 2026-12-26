import { companyDetails } from '../src/app/company.ts'
import { test, expect } from './portal.ts'

test('branch-scoped global search opens the correct record and persists the branch', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Select branch/ }).click()
  await page.getByRole('menuitem', { name: 'Anna Nagar' }).click()
  await expect(page.getByText('Kavya Ravi')).toBeVisible()
  await page.reload()
  await expect(
    page.getByRole('button', { name: 'Select branch, Anna Nagar' }),
  ).toBeVisible()
  await page.keyboard.press('Control+k')
  const input = page.getByPlaceholder('Name, phone, loan ID or packet…')
  await input.fill('Ananya')
  await expect(page.getByText('No results in Anna Nagar')).toBeVisible()
  await input.fill('PK-780')
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText('GL-2148')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Search workspace' }).click()
  await input.fill('Kavya')
  await page.getByRole('option', { name: /Kavya Ravi/ }).click()
  await expect(dialog.getByText('GL-2148')).toBeVisible()
})

test('notifications, profile and keyboard shortcuts', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Notifications/ }).click()
  await page.getByRole('button', { name: 'Mark all as read' }).click()
  await page.keyboard.press('Escape')
  await expect(
    page.getByRole('button', { name: 'Notifications, 0 unread' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'User menu' }).click()
  await page.getByRole('menuitem', { name: 'My profile' }).click()
  await expect(page.getByRole('dialog').getByText('staff', { exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('[role="dialog"],[role="menu"]')).toHaveCount(0)
  await page.keyboard.press('Alt+l')
  await expect(page.getByRole('heading', { name: 'Loan register' })).toBeVisible()
  await page.keyboard.press('Alt+n')
  await expect(page.getByLabel('Gross weight')).toBeVisible()
  await page.getByLabel('Gross weight').fill('21')
  await page.getByRole('button', { name: /Select branch/ }).click()
  await page.getByRole('menuitem', { name: 'Adyar' }).click()
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByLabel('Gross weight')).toHaveValue('21')
})

test('sidebar works in compact and touch layouts and follows routes', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Collapse sidebar' }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible()
  await page.getByRole('button', { name: 'Settings', exact: true }).click()
  await page.getByRole('link', { name: 'Appearance' }).click()
  await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toContainText(
    'Appearance',
  )
  await page.setViewportSize({ width: 360, height: 770 })
  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page.getByRole('link', { name: /Overdue loans/ }).click()
  await expect(page.getByRole('heading', { name: 'Overdue loans' })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('all palettes and modes update the shell from the theme drawer', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Theme settings' }).click()
  const dialog = page.getByRole('dialog')
  for (const mode of ['Dark', 'Light']) {
    await dialog.getByRole('button', { name: mode, exact: true }).click()
    for (const palette of [
      'Ocean',
      'Ember',
      'Iris',
      'Rose',
      'Slate',
      companyDetails.name,
    ]) {
      const button = dialog.getByRole('button', { name: palette, exact: true })
      await button.click()
      await expect(button).toHaveAttribute('aria-pressed', 'true')
      const sidebar = await dialog
        .getByRole('textbox', { name: 'Sidebar', exact: true })
        .inputValue()
      const rgb = sidebar.match(/[a-f0-9]{2}/gi)?.map((part) => parseInt(part, 16))
      await expect(page.locator('.workspace-nav')).toHaveCSS(
        'background-color',
        'rgb(' + rgb?.join(', ') + ')',
      )
    }
  }
  await dialog.getByRole('button', { name: 'System', exact: true }).click()
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('html')).toHaveClass(/dark/)
  await dialog.getByRole('textbox', { name: 'Sidebar', exact: true }).fill('#ffffff')
  await expect(page.locator('.workspace-nav')).toHaveCSS('color', 'rgb(0, 0, 0)')
})

test('dashboard fits desktop and small screens', async ({ page }) => {
  await page.goto('/')
  await page.getByText('Recent loans').waitFor()
  for (const width of [320, 375, 768, 960, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
})

test('sidebar previews on hover without shifting content and pins on demand', async ({
  page,
}) => {
  await page.goto('/')
  const sidebar = page.locator('.desktop-sidebar .workspace-nav')
  const body = page.locator('.workspace-body')
  const collapse = page.getByRole('button', { name: 'Use compact sidebar' })
  await expect(collapse).toHaveCSS('opacity', '0')
  await sidebar.hover()
  await expect(collapse).toHaveCSS('opacity', '1')
  await collapse.click()
  await page.mouse.move(640, 200)
  await expect(sidebar).toHaveCSS('width', '68px')
  const left = await body.evaluate((element) => element.getBoundingClientRect().left)
  await sidebar.hover()
  await expect(sidebar).toHaveCSS('width', '248px')
  await expect(sidebar.getByText('Loan register')).toBeVisible()
  expect(await body.evaluate((element) => element.getBoundingClientRect().left)).toBe(
    left,
  )
  await page.mouse.move(640, 200)
  await expect(sidebar).toHaveCSS('width', '68px')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await expect(sidebar).toHaveAttribute('data-preview', 'true')
  await page.keyboard.press('Escape')
  await expect(sidebar).toHaveAttribute('data-compact', 'true')
  await sidebar.hover()
  await page.getByRole('button', { name: 'Pin sidebar open' }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Collapse sidebar' })).toBeVisible()
})

test('uses the configured company in the page title and sidebar', async ({ page }) => {
  await page.goto('/')
  await expect(
    page.getByRole('link', { name: companyDetails.name + ' home' }),
  ).toContainText(companyDetails.name)
  expect(await page.title()).toContain(companyDetails.name)
})
