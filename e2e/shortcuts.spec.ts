import { test, expect } from './portal.ts'

test('Appearance hides individual toolbar shortcuts and removes an empty row', async ({
  page,
}) => {
  await page.goto('/appearance')
  await page.getByRole('button', { name: 'Layout', exact: true }).click()
  const dock = page.getByRole('group', { name: 'Productivity tools' })
  const toggle = (label: string) =>
    page.getByRole('switch', { name: 'Show ' + label, exact: true })
  const icons = page.locator('.sample-path svg')
  const tools = [
    ['Calculator', 'Financial calculator'],
    ['Recent', 'Recent records'],
    ['Split', 'Split workspace'],
    ['Lock', 'Session lock'],
  ]
  for (const [i, [label, title]] of tools.entries()) {
    const shortcut = dock.getByRole('button', { name: title })
    await expect(shortcut).toBeVisible()
    await toggle(label).click()
    await expect(shortcut).toHaveCount(0)
    await expect(icons).toHaveCount(3 - i)
  }
  await expect(dock).toHaveCount(0)
  await toggle('breadcrumbs').click()
  await expect(page.locator('.work-trail')).toHaveCSS('margin-bottom', '0px')
  await page.reload()
  await expect(page.locator('.workspace-content')).toBeVisible()
  await expect(dock).toHaveCount(0)
  await page.setViewportSize({ width: 360, height: 780 })
  await page.getByRole('button', { name: 'Layout', exact: true }).click()
  await toggle('Calculator').click()
  await expect(dock.getByRole('button')).toHaveCount(1)
  await expect(dock.getByRole('button', { name: 'Financial calculator' })).toBeVisible()
})
