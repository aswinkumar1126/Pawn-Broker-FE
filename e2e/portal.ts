import { test as base, type Page } from '@playwright/test'
export { expect, type Page } from '@playwright/test'

// Exercise the real login on full navigations. Authentication-specific tests use raw Playwright.
export async function preparePortal(page: Page) {
  await page.route('**/api/items?**', (route) =>
    route.fulfill({
      headers: { 'X-Has-More': 'false' },
      json: { success: true, message: 'Records retrieved.', data: [] },
    }),
  )
  async function login() {
    const form = page.locator('form').filter({ has: page.locator('[name=username]') })
    await form.locator('[name=username]').fill('staff')
    await form.locator('[name=password]').fill('mock-password')
    await form.getByRole('button', { name: 'Sign in', exact: true }).click()
    await page.locator('.workspace').first().waitFor({ state: 'attached' })
  }
  const visit = page.goto.bind(page)
  const reload = page.reload.bind(page)
  page.goto = async (...args) => {
    const response = await visit(...args)
    if (response) await login()
    return response
  }
  page.reload = async (...args) => {
    const response = await reload(...args)
    await login()
    return response
  }
}
export const test = base.extend({
  page: async ({ page }, provide) => {
    await preparePortal(page)
    await provide(page)
  },
})
