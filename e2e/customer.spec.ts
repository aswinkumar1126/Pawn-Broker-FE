import { expect, test, type Page } from './portal.ts'

const photo = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
)
function profile(page: Page) {
  const button = (name: string | RegExp) =>
    page.getByRole('button', { name, exact: typeof name === 'string' })
  const section = (name: string) =>
    page
      .getByRole('tablist', { name: 'Customer sections' })
      .getByRole('tab', { name, exact: true })
      .click()
  const action = (name: string) =>
    page
      .getByRole('group', { name: 'Customer actions' })
      .getByRole('button', { name })
      .click()
  async function open(id: string) {
    await page.goto('/customers#customer:' + id)
    await expect(page.locator('.c360-id:visible')).toHaveText(id)
  }
  const dialog = page.getByRole('dialog')
  const alerts = page.getByRole('region', { name: 'Customer alerts' })
  return { button, section, action, open, dialog, alerts }
}
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime('2026-12-25T10:00:00+05:30')
})

test('opens from the directory with the balance, alerts and every section', async ({
  page,
}) => {
  const { section, alerts, button } = profile(page)
  await page.goto('/customers')
  await page.getByRole('link', { name: 'Ravi Kumar' }).click()
  await expect(page.getByRole('heading', { name: 'Ravi Kumar' })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  const summary = page.getByRole('region', { name: 'Financial summary' })
  await expect(summary).toContainText('₹1,69,115')
  await summary.getByRole('button', { name: /^Interest due/ }).click()
  await expect(summary.getByRole('row', { name: /GL-2045/ })).toContainText('₹20,115')
  for (const text of [
    'Overdue payment on GL-2045',
    'Commitment not fulfilled',
    'Address proof expired',
    'matures in 14 days',
  ])
    await expect(alerts).toContainText(text)
  await section('Loans')
  await button('Redeemed · 1').click()
  await expect(page.getByRole('article')).toHaveCount(1)
  await expect(page.getByRole('article')).toContainText('GL-1145')
  await section('Jewellery')
  await expect(page.locator('.c360-pieces li')).toHaveCount(12)
  await button('Show all 33 lines').click()
  await expect(page.locator('.c360-pieces li')).toHaveCount(33)
  await section('Transactions')
  await button('View receipt RC-2045-2').click()
  await expect(page.getByRole('dialog')).toContainText('₹2,235')
  await page.keyboard.press('Escape')
  await page.reload()
  await expect(page.locator('.c360-id:visible')).toHaveText('C-107')
})

test('timeline filters, expands and links to connected records', async ({ page }) => {
  const { open, section, button } = profile(page)
  await open('C-104')
  await section('Timeline')
  const timeline = page.locator('.c360-timeline')
  const filters = page.getByRole('group', { name: 'Filter timeline' })
  await filters.getByRole('button', { name: 'Loans' }).click()
  await expect(timeline.getByRole('region').first()).toContainText('8 January 2026')
  await timeline.getByRole('button', { name: /Gold loan created GL-2048/ }).click()
  await expect(timeline).toContainText('Jewellery · 1 Chain 22K · 18.350 gm')
  await expect(timeline).toContainText('Approved by Branch manager')
  await filters.getByRole('button', { name: 'Loans' }).click()
  await filters.getByRole('button', { name: 'Payments' }).click()
  await timeline
    .getByRole('button', { name: /Interest payment received/ })
    .first()
    .click()
  await button('View receipt').click()
  await expect(page.getByRole('dialog')).toContainText('Receipt RC-2048-11')
  await page.keyboard.press('Escape')
  await timeline.getByRole('button', { name: 'Open GL-2048' }).click()
  await expect(page.getByRole('heading', { name: 'GL-2048' })).toBeVisible()
})

test('payments are checked, sent for approval and shown on the profile', async ({
  page,
}) => {
  const { open, action, dialog, button } = profile(page)
  await open('C-107')
  await action('Partial repayment')
  const amount = dialog.getByLabel('Amount received')
  await amount.fill('149000')
  await expect(dialog).toContainText('Use Redemption instead')
  await expect(dialog.getByRole('button', { name: 'Review' })).toBeDisabled()
  await amount.fill('49000')
  await dialog.getByLabel('Payment mode').selectOption('UPI')
  await expect(dialog.getByRole('button', { name: 'Review' })).toBeDisabled()
  await dialog.getByLabel('Payment reference').fill('UPI-778')
  await dialog.getByRole('button', { name: 'Review' }).click()
  await expect(dialog).toContainText('₹1,00,000')
  await dialog.getByRole('button', { name: 'Send for approval' }).click()
  const request = page.getByRole('article', { name: /Request GL-2045/ })
  await expect(request).toContainText('Repayment')
  await expect(request).toContainText('Pending')
  await expect(page.getByRole('region', { name: 'Financial summary' })).toContainText(
    '₹49,000 in requests, not posted',
  )
  await action('Renewal')
  await expect(dialog.getByLabel('Interest collected now')).toHaveValue('20115')
  await dialog.getByLabel('Interest collected now').fill('100')
  await expect(dialog).toContainText('Collect all the interest')
  await dialog.getByLabel('Interest collected now').fill('20115')
  await dialog.getByLabel('New term in months').selectOption('18')
  await dialog.getByRole('button', { name: 'Review' }).click()
  await dialog.getByRole('button', { name: 'Send for approval' }).click()
  await page.getByRole('link', { name: 'Open in approval desk' }).first().click()
  await expect(page.locator('.ap-review')).toContainText('Renewal')
  await expect(page.locator('.ap-review')).toContainText('18 months')
  await button('Approve').click()
  await button('Confirm approve').click()
  await page.goto('/ledger')
  await expect(page.getByRole('grid')).toContainText('Renewal')
})

test('new gold loan starts with this customer and keeps an unfinished draft', async ({
  page,
}) => {
  const { open, action } = profile(page)
  await open('C-109')
  await action('New gold loan')
  await expect(page.getByRole('combobox', { name: 'Customer' })).toHaveValue('Arjun Roy')
  await page.getByLabel('Gross weight').fill('24')
  await expect(page.getByText('Draft saved in this tab')).toBeVisible()
  await page.getByRole('tab', { name: 'C-109', exact: true }).click()
  await page.keyboard.press(']')
  await expect(page.locator('.c360-id:visible')).toHaveText('C-110')
  await action('New gold loan')
  await expect(page.getByText(/unfinished draft is still open/)).toContainText('C-110')
  await expect(page.getByLabel('Gross weight')).toHaveValue('24')
})

test('details, duplicates, documents and photographs are saved with an audit trail', async ({
  page,
}) => {
  const { open, action, dialog, section, alerts, button } = profile(page)
  await open('C-106')
  await expect(alerts).toContainText('Missing photograph')
  await action('Update details')
  await dialog.getByLabel('Customer name').fill('Ravi Kumar')
  await expect(dialog).toContainText('C-107 has the same name')
  await dialog.getByLabel('Mobile number').fill('12345')
  await dialog.getByRole('button', { name: 'Save changes' }).click()
  await expect(dialog).toContainText('Enter a 10 digit mobile number')
  await dialog.getByLabel('Mobile number').fill('9876543210')
  await dialog.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByRole('heading', { name: 'Ravi Kumar' })).toBeVisible()
  await expect(page.getByText('Mobile unverified')).toBeVisible()
  await expect(alerts).toContainText('Possible duplicate of C-107')
  await action('Upload document')
  await expect(dialog.getByLabel('Document type')).toHaveValue('Photograph')
  const file = dialog.locator('input[type=file]')
  await file.setInputFiles({
    name: 'x.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('x'),
  })
  await expect(dialog.getByRole('alert')).toBeVisible()
  await file.setInputFiles({ name: 'face.png', mimeType: 'image/png', buffer: photo })
  await dialog.getByRole('button', { name: 'Add document' }).click()
  await expect(page.getByRole('img', { name: 'Photograph of Ravi Kumar' })).toBeVisible()
  await expect(alerts).not.toContainText('Missing photograph')
  await section('Documents')
  const download = page.waitForEvent('download')
  await button('Download Photograph').click()
  expect((await download).suggestedFilename()).toBe('face.png')
  await section('Jewellery')
  await page
    .getByLabel('Photograph of GL-2046-1')
    .setInputFiles({ name: 'ring.png', mimeType: 'image/png', buffer: photo })
  await expect(page.getByRole('img', { name: /1 Ring, GL-2046-1/ })).toBeVisible()
  await page.reload()
  await section('Audit history')
  const audit = page.getByRole('table', { name: 'Audit history' })
  await expect(audit.getByRole('row', { name: /Customer name changed/ })).toContainText(
    'Meera Shah',
  )
  await expect(audit).toContainText('Photograph uploaded')
  await page.goto('/customers')
  await expect(page.getByRole('grid')).toContainText('9876543210')
})

test('follow-ups and notes update the alerts', async ({ page }) => {
  const { open, action, dialog, section, alerts, button } = profile(page)
  await open('C-110')
  await action('Schedule follow-up')
  await dialog.getByLabel('Type').selectOption('Commitment')
  await dialog.getByLabel('What needs to happen').fill('Pay half the interest')
  await dialog.getByLabel('Date').fill('2026-12-24')
  await expect(dialog.getByRole('button', { name: 'Save follow-up' })).toBeDisabled()
  await dialog.getByLabel('Date').fill('2026-12-26')
  await dialog.getByLabel('Amount promised').fill('700')
  await dialog.getByRole('button', { name: 'Save follow-up' }).click()
  await page.clock.setFixedTime('2026-12-28T10:00:00+05:30')
  await page.reload()
  await expect(alerts).toContainText('Commitment not fulfilled')
  await section('Follow-ups')
  await page
    .getByRole('listitem')
    .filter({ hasText: 'Pay half the interest' })
    .getByRole('button', { name: 'Mark done' })
    .click()
  await expect(alerts).not.toContainText('Commitment not fulfilled')
  await section('Notes')
  await page.getByLabel('Customer note').fill('Speaks Tamil and English')
  await page.getByLabel(/Important/).check()
  await button('Add note').click()
  await section('Overview')
  await expect(page.getByRole('region', { name: 'Pinned notes' })).toContainText(
    'Speaks Tamil',
  )
  await section('Notes')
  const note = page.locator('.c360-notes li').filter({ hasText: 'Speaks Tamil' })
  await note.getByRole('button', { name: 'Unpin note' }).click()
  await note.getByRole('button', { name: 'Delete note' }).click()
  await expect(note).toHaveCount(0)
  await section('Audit history')
  await expect(page.getByRole('table')).toContainText('Note deleted')
})

test('favourites, recent customers, comparison and keyboard navigation', async ({
  page,
}) => {
  const { open, button, dialog } = profile(page)
  await open('C-104')
  await button('Add to favourites').click()
  await page.keyboard.press('3')
  await expect(page.getByRole('tab', { name: 'Jewellery' })).toHaveAttribute(
    'aria-selected',
    'true',
  )
  await page.keyboard.press(']')
  await expect(page.locator('.c360-id:visible')).toHaveText('C-105')
  await page.keyboard.press('[')
  await expect(page.locator('.c360-id:visible')).toHaveText('C-104')
  await expect(page.getByRole('tab', { name: 'Jewellery' })).toHaveAttribute(
    'aria-selected',
    'true',
  )
  await page.goto('/customers')
  await expect(
    page.getByRole('link', { name: 'Favourite Ananya Rao, C-104' }),
  ).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'Recent Karthik Raj, C-105' }),
  ).toBeVisible()
  await button('Compare customers').click()
  for (const name of ['Ananya Rao', 'Priya Raman']) {
    await dialog.getByRole('combobox').fill(name)
    await page.getByRole('option', { name }).click()
  }
  const first = dialog.getByRole('group', { name: 'C-104' })
  await expect(first).toContainText('₹72,500')
  await expect(first).toContainText('•••• 3100')
  await expect(dialog.getByRole('group', { name: 'C-112' })).toContainText('•••• 3100')
  await button('Remove C-104').click()
  await expect(first).toHaveCount(0)
})

test('statement export, full screen and privacy', async ({ page }) => {
  const { open, button, section } = profile(page)
  await open('C-104')
  await button('Statement').click()
  await expect(page.getByLabel('Principal left summary')).toHaveValue('None')
  await expect(page.getByLabel('Received summary')).toHaveValue('Sum')
  const pending = page.waitForEvent('download')
  await button('Export CSV').click()
  const file = await pending
  expect(file.suggestedFilename()).toContain('C-104')
  const chunks: Buffer[] = []
  for await (const chunk of await file.createReadStream()) chunks.push(chunk as Buffer)
  const csv = Buffer.concat(chunks).toString()
  expect(csv).toContain('Loan opening')
  expect(csv).toContain('RC-2048-P')
  await page.keyboard.press('Escape')
  await button('Full screen').click()
  await expect(page.locator('.c360')).toHaveCSS('position', 'fixed')
  await button('Exit full screen').click()
  await expect(page.locator('.c360')).toHaveCSS('position', 'static')
  await page.keyboard.press('Alt+p')
  const main = page.getByRole('main')
  for (const name of ['Overview', 'Documents', 'Timeline', 'Follow-ups', 'Notes']) {
    await section(name)
    for (const secret of [
      'Ananya Rao',
      'ananya@',
      'Temple Street',
      '72,500',
      'Hand over',
      'proof.pdf',
      'discuss renewal',
    ])
      await expect(main).not.toContainText(secret)
  }
})

test('Appearance chooses the sections and every width fits', async ({ page }) => {
  const { open } = profile(page)
  await page.goto('/appearance')
  await page.getByRole('button', { name: 'Customers', exact: true }).click()
  for (const name of ['Quick actions', 'Customer alerts', 'Notes section'])
    await page.getByRole('switch', { name }).click()
  await open('C-107')
  await expect(page.getByRole('group', { name: 'Customer actions' })).toHaveCount(0)
  await expect(page.getByRole('region', { name: 'Customer alerts' })).toHaveCount(0)
  const sections = page.getByRole('tablist', { name: 'Customer sections' })
  await expect(sections.getByRole('tab')).toHaveCount(9)
  await expect(sections.getByRole('tab', { name: 'Notes' })).toHaveCount(0)
  await page.goto('/appearance')
  await page.getByRole('button', { name: 'Reset defaults' }).click()
  await open('C-107')
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const key of ['1', '2', '4', '6']) {
      await page.keyboard.press(key)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    }
  }
})
