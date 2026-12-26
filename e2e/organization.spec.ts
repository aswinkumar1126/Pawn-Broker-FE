import { test, expect, type Page } from '@playwright/test'
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true })
async function signIn(page: Page) {
  await page.getByLabel('Username').fill('alex')
  await page.getByLabel('Password', { exact: true }).fill('mock-password')
  await button(page, 'Sign in').click()
}
test('direct links stay behind the portal gate and a denied role cannot enter', async ({
  page,
}) => {
  await page.route('**/api/**', (route) =>
    route.fulfill({
      status: 403,
      json: { success: false, message: 'Permission denied.', data: null },
    }),
  )
  await page.goto('/loans/new')
  await expect(button(page, 'Sign in')).toBeVisible()
  await expect(page.locator('.workspace')).toHaveCount(0)
  await signIn(page)
  await expect(page.getByRole('alert')).toContainText('administrator')
  await expect(page.locator('.workspace')).toHaveCount(0)
})
test('organization access is independent from catalog permission', async ({ page }) => {
  await page.route('**/api/**', (route) => {
    const ok = new URL(route.request().url()).pathname === '/api/items'
    return route.fulfill({
      status: ok ? 200 : 403,
      headers: { 'X-Has-More': 'false' },
      json: { success: ok, message: 'Access', data: ok ? [] : null },
    })
  })
  await page.goto('/masters/companies')
  await signIn(page)
  await expect(page.getByRole('alert')).toContainText('setup permission')
  await expect(button(page, 'Add company')).toHaveCount(0)
  await button(page, 'User menu').click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
  await expect(button(page, 'Sign in')).toBeVisible()
  await expect(page.locator('.workspace')).toHaveCount(0)
})
test('setup user creates company and branch, filters, edits and inspects linked branches', async ({
  page,
}) => {
  const id = '11111111-1111-1111-1111-111111111111'
  type Row = Record<string, unknown>
  const data: Record<string, Row[]> = {
    companies: [{ id: 'old', name: 'Old company', code: 'OLD', active: false }],
    branches: [],
  }
  const writes: Row[] = []
  await page.route('**/api/**', async (route) => {
    const req = route.request()
    const url = new URL(req.url())
    const [, , key, record] = url.pathname.split('/')
    const list = data[key]
    const send = (value: unknown, status = 200) =>
      route.fulfill({
        status,
        headers: { 'X-Has-More': 'false' },
        json: { success: status < 400, message: 'Result', data: value },
      })
    if (!list || req.headers().authorization !== 'Basic ' + btoa('alex:mock-password'))
      return send(null, 403)
    const row = list.find((entry) => entry.id === record)
    if (req.method() === 'GET')
      return send(
        record
          ? row
          : list.filter(
              (r) =>
                !url.searchParams.has('parentId') ||
                url.searchParams.get('parentId') === r.companyId,
            ),
      )
    const body = req.postDataJSON()
    writes.push(body)
    if (req.method() === 'PUT' && row) return send(Object.assign(row, body))
    if (req.method() !== 'POST') return send(null, 400)
    const created = { ...body, active: true, id: key === 'companies' ? id : 'branch1' }
    list.push(created)
    return send(created, 201)
  })
  await page.goto('/masters/companies')
  await signIn(page)
  await button(page, 'Add company').click()
  await page.getByLabel('Company code', { exact: true }).fill('-bad')
  await page.getByLabel('Company name', { exact: true }).fill('Aurora')
  await button(page, 'Save').click()
  await expect(page.getByRole('alert')).toContainText('Start with')
  await page.getByLabel('Company code', { exact: true }).fill('au')
  await button(page, 'Save').click()
  await expect(button(page, 'Aurora')).toBeVisible()
  expect(writes[0]).toEqual({ name: 'Aurora', code: 'AU' })
  await page.locator('.lm-nav:visible').getByText('Branch master').click()
  await page.getByLabel('Filter by company').selectOption(id)
  await button(page, 'Add branch').click()
  await expect(page.getByLabel('Company', { exact: true })).toHaveValue(id)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.locator('.lm-page-editor')).toBeVisible()
  await expect(page.locator('.lm-page-editor option[value="old"]')).toHaveCount(0)
  await page.getByLabel('Branch code', { exact: true }).fill('hq')
  await page.getByLabel('Branch name', { exact: true }).fill('Head office')
  await button(page, 'Save').click()
  await button(page, 'Head office').click()
  await button(page, 'Edit branch').click()
  await expect(page.locator('.lm-fixed')).toContainText('Aurora (AU)')
  await page.getByLabel('Branch name', { exact: true }).fill('Main office')
  await button(page, 'Save').click()
  await expect(button(page, 'Main office')).toBeVisible()
  expect(writes[2]).toEqual({ companyId: id, code: 'HQ', name: 'Main office' })
  await page.locator('.lm-nav:visible').getByText('Company master').click()
  await button(page, 'Aurora').click()
  await expect(page.locator('.lm-related')).toContainText('Main office')
})
