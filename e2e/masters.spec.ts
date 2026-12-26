import { test, expect, type Page } from '@playwright/test'
async function mock(page: Page) {
  const item = {
    id: '11111111-1111-1111-1111-111111111111',
    itemName: 'Gold chain',
    unit: 'GRAM',
    dispOrder: 1,
    active: true,
  }
  const period = {
    id: '22222222-2222-2222-2222-222222222222',
    periodName: 'Quarterly',
    days: 90,
    annualInterestRate: 12.3456,
    active: true,
  }
  type Row = Record<string, unknown>
  const records: Record<string, Row[]> = {
    items: [
      item,
      ...Array.from({ length: 26 }, (_, i) => ({
        ...item,
        id: 'other' + i,
        itemName: 'Ornament ' + (i + 1),
      })),
    ],
    periods: [period],
    ranges: [],
  }
  const writes: Row[] = []
  let forbidden = false,
    expired = false,
    conflict = false
  await page.route('**/api/**', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const [, , resource, id] = url.pathname.split('/')
    const table = records[resource]
    const respond = (data: unknown, status = 200, message = 'Done', more = false) =>
      route.fulfill({
        status,
        headers: { 'X-Has-More': String(more) },
        json: { success: status < 400, message, data },
      })
    if (!table) return respond(null, 404)
    if (
      expired ||
      request.headers()['authorization'] !== 'Basic ' + btoa('staff:mock-password')
    )
      return respond(null, 401)
    const row = table.find((x) => x.id === id)
    if (request.method() === 'GET') {
      if (id) return row ? respond(row) : respond(null, 404)
      const params = url.searchParams
      const offset = Number(params.get('offset')),
        limit = Number(params.get('limit'))
      const filtered = table.filter(
        (r) =>
          (!params.has('active') || params.get('active') === String(r.active)) &&
          (!params.has('parentId') || params.get('parentId') === r.itemId) &&
          String(r.itemName ?? r.periodName)
            .toLowerCase()
            .includes((params.get('q') || '').toLowerCase()),
      )
      return respond(
        filtered.slice(offset, offset + limit),
        200,
        'OK',
        offset + limit < filtered.length,
      )
    }
    if (forbidden) return respond(null, 403)
    if (conflict)
      return respond(
        null,
        409,
        'An active appraisal range overlaps these dates and values.',
      )
    const body = request.postDataJSON()
    writes.push(body)
    if (request.method() === 'PATCH' && row) {
      row.active = body.active
      return respond(null)
    }
    if (request.method() === 'PUT' && row) {
      Object.assign(row, body)
      return respond(row)
    }
    if (request.method() !== 'POST') return respond(null, 400)
    const entry = {
      id: 'new-' + table.length,
      active: true,
      ...body,
      ...(resource === 'ranges'
        ? { itemName: item.itemName, periodName: period.periodName }
        : {}),
    }
    table.unshift(entry)
    return respond(entry, 201)
  })
  return {
    writes,
    forbid: () => (forbidden = true),
    expire: () => (expired = true),
    overlap: (v: boolean) => (conflict = v),
  }
}
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true })
async function login(page: Page, path = 'items') {
  await page.goto('/masters/' + path)
  await page.getByLabel('Username', { exact: true }).fill('staff')
  await page.getByLabel('Password', { exact: true }).fill('mock-password')
  await button(page, 'Sign in').click()
  await expect(button(page, 'Sign out')).toBeVisible()
}
test('A list search preserves the draft and switching records requires confirmation', async ({
  page,
}) => {
  await mock(page)
  await login(page)
  const name = page.getByLabel('Item name', { exact: true })
  await name.fill('Silver ring')
  await name.press('Enter')
  const unit = page.getByLabel('Unit', { exact: true })
  await expect(unit).toBeFocused()
  await unit.press('Shift+Enter')
  await expect(name).toBeFocused()
  await page.getByLabel('Search masters').fill('chain')
  await expect(page.locator('.lm-list footer')).toContainText('1–1')
  await expect(name).toHaveValue('Silver ring')
  await button(page, 'Edit Gold chain').click()
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click()
  await expect(name).toHaveValue('Silver ring')
  await button(page, 'Edit Gold chain').click()
  await button(page, 'Discard changes').click()
  await expect(name).toHaveValue('Gold chain')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(button(page, 'Gold chain')).toBeVisible()
})
test('Item setup, paging, activation, fixed units, edit and sign out', async ({
  page,
}) => {
  const { writes } = await mock(page)
  await login(page)
  await page.getByLabel('Rows per request').selectOption('25')
  await button(page, 'Next').click()
  await expect(page.locator('.lm-card footer')).toContainText('26–27')
  await button(page, 'Previous').click()
  await page.getByLabel('Search masters').fill('chain')
  await expect(page.locator('.lm-card footer')).toContainText('1–1')
  await button(page, 'Gold chain').click()
  await button(page, 'Edit item').click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Edit item' })).toBeVisible()
  await expect(page.getByText('Grams (gm)', { exact: true })).toBeVisible()
  await page.getByLabel('Display order', { exact: true }).fill('4')
  await button(page, 'Save').click()
  await expect(page.locator('.lm-page-editor')).toHaveCount(0)
  await expect(page.getByLabel('Search masters')).toHaveValue('chain')
  expect(writes[0]).toEqual({ itemName: 'Gold chain', unit: 'GRAM', dispOrder: 4 })
  await button(page, 'Gold chain').click()
  await button(page, 'Deactivate').click()
  await button(page, 'Confirm deactivate').click()
  await page.getByLabel('Record status').selectOption('inactive')
  await button(page, 'Gold chain').click()
  await button(page, 'Activate').click()
  await button(page, 'Confirm activate').click()
  await expect(page.locator('.lm-card')).toContainText('No matching records')
  await button(page, 'Clear filters').click()
  await button(page, 'Add item').click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Add item' })).toBeVisible()
  await page.getByLabel('Item name', { exact: true }).fill('Stud')
  await page.getByLabel('Unit', { exact: true }).selectOption('PCS')
  await button(page, 'Save and new').click()
  await expect(page.getByLabel('Item name', { exact: true })).toHaveValue('')
  await button(page, 'Cancel').click()
  await button(page, 'Export grid').click()
  await expect(page.locator('.export-paper')).toContainText('Prepared by staff')
  await expect(page.locator('.export-paper')).not.toContainText('Sample data')
  await page.keyboard.press('Escape')
  await button(page, 'Sign out').click()
  await expect(button(page, 'Sign in')).toBeVisible()
})
test('Lending periods and ranges validate input, preserve conflicts and share sign-in', async ({
  page,
}) => {
  const api = await mock(page)
  await login(page, 'periods')
  await button(page, 'Add period').click()
  await page.getByLabel('Period name', { exact: true }).fill('Annual')
  await page.getByLabel('Loan days', { exact: true }).fill('0')
  await page.getByLabel('Annual interest rate (%)', { exact: true }).fill('10.2345')
  await button(page, 'Save').click()
  await expect(page.getByRole('alert')).toContainText('whole numbers')
  await page.getByLabel('Loan days', { exact: true }).fill('365')
  await button(page, 'Save and continue').click()
  await expect(page.getByRole('heading', { name: 'Edit period' })).toBeVisible()
  await button(page, 'Cancel').click()
  await page.locator('.lm-nav:visible').getByText('Appraisal ranges').click()
  await button(page, 'Add range').click()
  await page.getByLabel('Item', { exact: true }).selectOption({ label: 'Gold chain' })
  await page.getByLabel('Period', { exact: true }).selectOption({ label: 'Quarterly' })
  await page.getByLabel('Advance (%)', { exact: true }).fill('75')
  await page.getByLabel('Pick Effective from').fill('2026-01-01')
  await page.getByLabel('Example appraisal').fill('2000')
  await expect(page.locator('.lm-example output')).toContainText('1,500')
  await button(page, 'Fullscreen').click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect((await page.locator('.lm-page-editor:visible').boundingBox())?.width).toBe(
    page.viewportSize()?.width,
  )
  api.overlap(true)
  await button(page, 'Save').click()
  await expect(page.getByRole('alert')).toContainText('overlaps')
  await expect(page.getByLabel('Advance (%)', { exact: true })).toHaveValue('75')
  api.overlap(false)
  await button(page, 'Save').click()
  await expect(page.locator('.lm-page-editor')).toHaveCount(0)
  expect(api.writes[1]).toMatchObject({
    effectiveFrom: '2026-01-01',
    effectiveTo: null,
    advancePercentage: 75,
    fromRange: 0,
    toRange: null,
  })
  await expect(page.locator('.lm-card:visible')).toContainText('Open-ended')
})
test('Mobile visibility, unsaved changes, denied writes and expired sessions', async ({
  page,
}) => {
  const api = await mock(page)
  await page.setViewportSize({ width: 320, height: 800 })
  await login(page)
  await button(page, 'Add item').click()
  const rows = page.locator('.lm-page-editor .form-field')
  await expect(rows).toHaveCount(3)
  for (const field of await rows.all()) {
    const label = await field.locator('label').boundingBox()
    const control = await field.locator('.ui-field').boundingBox()
    if (!label || !control) throw new Error('Missing field or label')
    expect(label.x + label.width).toBeLessThan(control.x)
    expect(
      Math.abs(label.y + label.height / 2 - control.y - control.height / 2),
    ).toBeLessThan(2)
  }
  await page.getByLabel('Item name', { exact: true }).fill('Test')
  await button(page, 'Cancel').click()
  await button(page, 'Discard changes').click()
  await button(page, 'Add item').click()
  await page.getByLabel('Item name', { exact: true }).fill('Test')
  api.forbid()
  await button(page, 'Save').click()
  await expect(page.getByRole('alert')).toContainText('write permission')
  await button(page, 'Cancel').click()
  await button(page, 'Discard changes').click()
  await expect(button(page, 'Add item')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  api.expire()
  await button(page, 'Refresh records').click()
  await expect(button(page, 'Sign in')).toBeVisible()
})

test('rejected credentials, in-memory sign-in and retained grid state', async ({
  page,
}) => {
  await mock(page)
  await page.goto('/masters/items')
  await page.getByLabel('Username', { exact: true }).fill('staff')
  const password = page.getByLabel('Password', { exact: true })
  await password.fill('invalid')
  await button(page, 'Sign in').click()
  await expect(page.getByRole('alert')).toContainText('Sign-in failed')
  await password.fill('mock-password')
  await button(page, 'Sign in').click()
  await button(page, 'Gold chain').waitFor()
  const heading = page.locator('.lm [role=columnheader][col-id=itemName]')
  await heading.locator('.ag-header-cell-text').click()
  await expect(heading).toHaveAttribute('aria-sort', 'ascending')
  await page.getByLabel('Rows per request').selectOption('25')
  await button(page, 'Next').click()
  await expect(page.locator('.lm-card footer')).toContainText('26\u201327')
  await expect(heading).toHaveAttribute('aria-sort', 'ascending')
  await page.reload()
  await expect(button(page, 'Sign in')).toBeVisible()
})
