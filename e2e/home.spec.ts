import { expect, test } from './portal.ts'

test('preserves custom colors and mode across reload and restores defaults', async ({
  page,
}) => {
  await page.goto('/appearance')
  const root = page.locator('html')
  const primary = page.getByRole('textbox', { name: 'Primary', exact: true })
  await page.getByRole('button', { name: 'Dark', exact: true }).click()
  await page.getByRole('button', { name: 'Ocean', exact: true }).click()
  await expect(primary).toHaveValue('#275BCE')
  await primary.fill('#ffffff')
  await primary.press('Enter')
  await expect(page.getByText('Custom', { exact: true })).toBeVisible()
  await page.reload()
  await expect(primary).toHaveValue('#FFFFFF')
  await expect(root).toHaveClass(/dark/)
  await expect(page.locator('.sample-heading button')).toHaveCSS('color', 'rgb(0, 0, 0)')
  await primary.fill('broken')
  await expect(primary).toHaveAttribute('aria-invalid', 'true')
  await primary.blur()
  await expect(primary).toHaveValue('#FFFFFF')
  await page.getByRole('button', { name: 'Reset defaults' }).click()
  await expect(primary).toHaveValue('#08785D')
  await expect(root).not.toHaveClass(/dark/)
})

test('system mode follows the device until manually overridden', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/appearance')
  await page.getByRole('button', { name: 'System', exact: true }).click()
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.getByRole('button', { name: 'Light', exact: true }).click()
  await expect(page.locator('html')).not.toHaveClass(/dark/)
})

test('handles invalid stored preferences and narrow layouts', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('pawn-broker.appearance.v1', 'invalid'),
  )
  await page.goto('/appearance')
  await page.getByRole('button', { name: 'mobile preview' }).click()
  await expect(page.locator('.sample aside')).toBeHidden()
  await page.getByRole('button', { name: 'desktop preview' }).click()
  await expect(page.locator('.sample aside')).toBeVisible()
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
})

test('font settings scale interface text, persist and restore independently of colors', async ({
  page,
}) => {
  await page.goto('/appearance')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const title = page.getByRole('heading', { name: 'Appearance', exact: true })
  await expect(button('Inter')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('body')).toHaveCSS('font-size', '13px')
  await expect(title).toHaveCSS('font-size', '18px')
  await expect(page.locator('.type-controls .text-2xs').last()).toHaveCSS(
    'font-size',
    '11px',
  )
  await button('Dark').click()
  await button('Manrope').click()
  await button('Large 14 px').click()
  await page.getByRole('switch', { name: 'Higher contrast' }).click()
  await page.reload()
  await expect(page.locator('body')).toHaveCSS('font-family', /Manrope/)
  await expect(page.locator('body')).toHaveCSS('font-size', '14px')
  await expect(page.locator('.type-controls .text-2xs').last()).toHaveCSS(
    'font-size',
    '12px',
  )
  await expect(page.locator('html')).toHaveClass(/higher-contrast/)
  await expect(page.locator('.caption')).toHaveCSS('color', 'rgb(216, 226, 240)')
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
  await page.goto('/')
  await button('Theme settings').click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Georgia', exact: true }).click()
  await dialog.getByRole('button', { name: 'Small 12 px' }).click()
  await expect(page.locator('body')).toHaveCSS('font-family', /Georgia/)
  await expect(page.locator('.nav-item').first()).toHaveCSS('font-size', '12px')
  await expect(page.locator('.overview-heading h1')).toHaveCSS('font-size', '16px')
  await dialog.getByRole('button', { name: 'Restore recommended typography' }).click()
  await expect(page.locator('body')).toHaveCSS('font-family', /Inter/)
  await expect(page.locator('html')).toHaveClass(/dark/)
  await dialog.getByRole('button', { name: 'Reset defaults' }).click()
  await expect(page.locator('html')).not.toHaveClass(/higher-contrast/)
})

test('upgrades existing appearance settings without losing saved colors', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      'pawn-broker.appearance.v1',
      JSON.stringify({
        mode: 'dark',
        colors: {
          primary: '#227744',
          secondary: '#448822',
          accent: '#ffcc00',
          sidebar: '#102030',
          sidebarPrimary: '#fedcba',
        },
      }),
    ),
  )
  await page.goto('/appearance')
  await expect(page.getByRole('textbox', { name: 'Primary', exact: true })).toHaveValue(
    '#227744',
  )
  await expect(page.locator('body')).toHaveCSS('font-size', '13px')
  await expect(page.locator('html')).toHaveClass(/dark/)
})
