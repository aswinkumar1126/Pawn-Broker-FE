import { test, expect, type Page } from './portal.ts'

function settings(page: Page) {
  const category = (name: string) =>
    page
      .getByRole('group', { name: 'Appearance categories' })
      .getByRole('button', { name, exact: true })
      .click()
  const choice = (name: string, value: string) =>
    page.getByRole('combobox', { name, exact: true }).selectOption(value)
  const toggle = (name: string) => page.getByRole('switch', { name, exact: true }).click()
  return { category, choice, toggle }
}

test('component styles are live in the page, drawer and workspace', async ({ page }) => {
  const { category, choice } = settings(page)
  await page.goto('/appearance')
  await page.locator('.sample-heading button').click()
  await page.getByLabel('Sample loan amount').fill('1200')
  await page.getByRole('button', { name: 'Save loan' }).click()
  await expect(page.getByText('Saved in this preview only')).toBeVisible()
  await page.getByRole('button', { name: 'Cancel', exact: true }).click()
  await expect(page.locator('.sample-heading')).toContainText('Overview')
  await category('Components')
  await choice('Corner radius', 'Sharp')
  await choice('Input style', 'Underlined')
  await choice('Primary buttons', 'Outlined')
  await choice('Letter spacing', 'Relaxed')
  await choice('Icon stroke', 'Bold')
  await choice('Page transition', 'Slide')
  await choice('Animation speed', 'Off')
  await expect(page.getByLabel('Sample loan amount')).toHaveCSS('border-top-width', '0px')
  await expect(page.locator('.sample-heading .ui-button')).toHaveCSS(
    'border-radius',
    '0px',
  )
  await expect(page.locator('.sample-main')).toHaveCSS('animation-duration', '0s')
  await page.goto('/loans/new')
  await expect(page.getByLabel('Gross weight')).toHaveCSS('border-top-width', '0px')
  await expect(page.locator('.ui-panel').first()).toHaveCSS('border-radius', '0px')
  await page.getByRole('button', { name: 'Theme settings' }).click()
  await category('Components')
  await expect(page.getByRole('combobox', { name: 'Icon stroke' })).toHaveValue('Bold')
  await page.getByRole('button', { name: 'Reset defaults' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-radius', 'Subtle')
})
test('layout settings stay synchronized with navigation and persist on reload', async ({
  page,
}) => {
  const { category, choice, toggle } = settings(page)
  await page.goto('/appearance')
  await category('Layout')
  await page.getByRole('slider', { name: 'Expanded width' }).press('End')
  await expect(page.locator('.desktop-sidebar')).toHaveCSS('width', '320px')
  await choice('Sidebar behavior', 'Collapsed')
  await page.locator('.workspace-nav').hover()
  await expect(page.locator('.workspace-nav')).toHaveAttribute('data-preview', 'false')
  await choice('Sidebar style', 'Floating')
  await choice('Header style', 'Compact')
  await choice('Content width', 'Custom')
  await page.getByRole('slider', { name: 'Maximum width' }).press('Home')
  await toggle('Sticky header')
  await toggle('Show breadcrumbs')
  await page.reload()
  await expect(page.locator('.workspace-header')).toHaveCSS('position', 'relative')
  await expect(page.locator('.trail')).toBeHidden()
  await expect(page.locator('.workspace-content')).toHaveCSS('width', '720px')
  await expect(page.locator('.desktop-sidebar')).toHaveCSS('width', '68px')
  await page.getByRole('button', { name: 'Expand sidebar' }).click()
  await category('Layout')
  await expect(page.getByRole('combobox', { name: 'Sidebar behavior' })).toHaveValue(
    'Expanded',
  )
})

test('table styles reach both the register and grouped report', async ({ page }) => {
  const { category, choice, toggle } = settings(page)
  await page.goto('/appearance')
  await category('Tables')
  const heading = page.getByRole('table', { name: 'Sample ledger' }).locator('th').first()
  await expect(heading).toHaveCSS('text-transform', 'uppercase')
  await choice('Header case', 'Original')
  await expect(heading).toHaveCSS('text-transform', 'none')
  await choice('Header case', 'Lowercase')
  await expect(heading).toHaveCSS('text-transform', 'lowercase')
  await choice('Row height', 'Compact')
  await choice('Table font size', 'Large')
  await choice('Numeric alignment', 'Left')
  await choice('Header background', 'Custom')
  await page.getByLabel('Header color', { exact: true }).fill('#123456')
  await page.getByLabel('Negative amounts', { exact: true }).fill('#ba1733')
  await toggle('Vertical borders')
  await toggle('Horizontal borders')
  await toggle('Sticky column headers')
  const table = page.getByRole('table', { name: 'Sample ledger' })
  await expect(table.getByText('-₹4,500')).toHaveCSS('color', 'rgb(186, 23, 51)')
  await expect(table.locator('thead')).toHaveCSS('position', 'static')
  await expect(table.locator('th').first()).toHaveCSS(
    'background-color',
    'rgb(18, 52, 86)',
  )
  await page.goto('/loans')
  await expect(page.locator('.ag-header-cell-text').first()).toHaveCSS(
    'text-transform',
    'lowercase',
  )
  const cell = page.locator('.ag-row [col-id=amount]').first()
  await expect(cell).toHaveCSS('text-align', 'left')
  await expect(cell).toHaveCSS('font-size', '14px')
  await expect(page.locator('.ag-header').first()).toHaveCSS(
    '--ag-header-background-color',
    '#123456',
  )
  await expect(page.locator('.ag-row').first()).toHaveCSS('height', '36px')
  await page.getByRole('button', { name: 'Report view' }).click()
  const report = page.getByRole('table', { name: 'Loans by status' })
  await expect(report.locator('thead')).toHaveCSS('position', 'static')
  await expect(report.locator('td[data-number=true]').first()).toHaveCSS(
    'text-align',
    'left',
  )
  await expect(report.locator('th').first()).toHaveCSS(
    'background-color',
    'rgb(18, 52, 86)',
  )
})
