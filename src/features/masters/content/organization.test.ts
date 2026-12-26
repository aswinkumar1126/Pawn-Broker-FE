import { expect, it } from 'vitest'
import { companies } from '../pages/company/content/master'
import { branches } from '../pages/branch/content/master'
import { initialDraft, prepare } from './model'
it('normalizes organization codes and omits joined values and audit fields', () => {
  const row = {
    id: 'branch',
    companyId: 'parent',
    name: ' Main branch ',
    code: 'hq-01',
    active: true,
    companyName: 'Owner',
  }
  const draft = initialDraft(branches, row)
  expect(prepare(branches, draft).data).toEqual({
    companyId: 'parent',
    name: 'Main branch',
    code: 'HQ-01',
  })
})
it('checks code and name limits', () => {
  for (const code of ['_HQ', 'a'.repeat(41), 'A B', 'A+'])
    expect(prepare(companies, { code, name: 'Example' }).errors.code).toBeTruthy()
  expect(
    prepare(companies, { code: 'A_1', name: 'n'.repeat(161) }).errors.name,
  ).toBeTruthy()
  expect(prepare(companies, { code: 'A_1', name: 'n'.repeat(160) }).errors).toEqual({})
})
