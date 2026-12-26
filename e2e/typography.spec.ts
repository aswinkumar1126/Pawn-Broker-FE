import { test, expect } from './portal.ts'
import { fontNames } from '../src/theme/typography.ts'

const routes = [
  '/',
  '/printers',
  '/appearance',
  '/tasks',
  '/ledger',
  '/customers',
  '/loans',
  '/loans/active',
  '/loans/overdue',
  '/loans/pending',
  '/loans/new',
  '/components',
]

for (const mode of ['light', 'dark'] as const) {
  for (const width of [320, 1280]) {
    test(`large type fits every route in ${mode} mode at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 850 })
      await page.addInitScript(
        (settings) =>
          localStorage.setItem('pawn-broker.appearance.v1', JSON.stringify(settings)),
        {
          colors: {
            primary: '#08785d',
            secondary: '#c59b51',
            accent: '#def4eb',
            sidebar: '#102338',
            sidebarPrimary: '#f4ce88',
          },
          mode,
          font: 'Poppins',
          textSize: 'Large',
          density: mode === 'dark' ? 'Compact' : 'Comfortable',
        },
      )
      for (const path of routes) {
        await page.goto(path)
        await expect(page.locator('h1').first()).toBeVisible()
        await page.evaluate(() => document.fonts.ready)
        await expect(page.locator('body')).toHaveCSS('font-family', /Poppins/)
        await expect(page.locator('body')).toHaveCSS('font-size', '14px')
        expect(
          await page.evaluate(() => document.documentElement.classList.contains('dark')),
        ).toBe(mode === 'dark')
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
          path,
        ).toBe(width)
        const clipped = await page
          .locator(
            '.workspace-header, .nav-item, .sample .brand span:last-child, .studio-tile, .print-inspector, .type-controls button, .summary-tile, .workspace-content > main',
          )
          .evaluateAll((nodes) =>
            nodes
              .filter(
                (node) => node.clientWidth && node.scrollWidth > node.clientWidth + 2,
              )
              .map((n) => n.className),
          )
        expect(clipped, path).toEqual([])
      }
    })
  }
}

test('density and all font choices survive reload and update the printer workspace', async ({
  page,
}) => {
  await page.goto('/appearance')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  for (const font of fontNames) {
    await button(font).click()
    await expect(button(font)).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('body')).toHaveCSS(
      'font-family',
      new RegExp(font === 'System UI' ? 'system-ui' : font),
    )
  }
  await button('Lato').click()
  const nav = page.locator('.nav-item').first()
  const comfortable = (await nav.boundingBox())!.height
  await button('Compact').click()
  expect((await nav.boundingBox())!.height).toBeLessThan(comfortable)
  await page.goto('/printers')
  await expect(page.locator('html')).toHaveAttribute('data-density', 'Compact')
  await expect(page.locator('body')).toHaveCSS('font-family', /Lato/)
  await button('Edit Company').click()
  const fontChoice = page.getByRole('combobox', { name: 'Font', exact: true })
  const picture = () =>
    page
      .locator('.print-mat canvas')
      .evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())
  await page.evaluate(() => document.fonts.ready)
  for (const font of ['Poppins', 'Lato', 'Times New Roman']) {
    const before = await picture()
    await fontChoice.selectOption(font)
    await expect.poll(async () => (await picture()) !== before).toBe(true)
  }
  await button('Save settings').click()
  await expect(page.getByText('Unsaved edits')).toBeHidden()
  await page.reload()
  await button('Edit Company').click()
  await expect(fontChoice).toHaveValue('Times New Roman')
  await button('Preview').click()
  await expect(
    page.getByRole('dialog').getByRole('button', { name: 'PDF' }),
  ).toBeEnabled()
})
