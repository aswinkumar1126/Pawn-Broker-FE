import { afterAll, beforeAll, expect, it } from 'vitest'
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { request } from './client'

const server = setupServer(
  http.get('https://example.test/api/status', () => HttpResponse.json({ ok: true })),
)
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())
it('unwraps a mocked API response', async () => {
  await expect(
    request({ baseURL: 'https://example.test/api', url: '/status' }),
  ).resolves.toEqual({
    ok: true,
  })
})
