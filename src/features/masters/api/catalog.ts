import { isAxiosError } from 'axios'
import { api } from '@/api/client'
import type { Area } from '@/features/auth/pages/login/types'
import type { Master, Filters, Resource } from '../types'

export class CatalogError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

type Envelope = { success: boolean; message: string; data: unknown }
export function basicHeader(user: string, password: string) {
  const bytes = new TextEncoder().encode(user.trim() + ':' + password)
  return 'Basic ' + btoa(Array.from(bytes, (n) => String.fromCharCode(n)).join(''))
}

export function createCatalog(
  authorization: string,
  denied: (status: number, area: Area) => void,
) {
  async function send(
    path: string,
    method: string,
    signal?: AbortSignal,
    params?: Filters,
    data?: unknown,
  ) {
    try {
      const response = await api.request<Envelope>({
        url: path,
        method,
        signal,
        params,
        data,
        headers: { Authorization: authorization },
      })
      const body = response.data
      if (body?.success !== true)
        throw new CatalogError(
          0,
          'Unexpected API response. Check the API base URL and development proxy.',
        )
      return { value: body.data, more: response.headers['x-has-more'] }
    } catch (error) {
      if (!isAxiosError(error)) throw error
      if (signal?.aborted) throw new DOMException('Cancelled', 'AbortError')
      const status = error.response?.status ?? 0
      const setup = /^(companies|branches)(\/|$)/.test(path)
      if (status === 401 || (status === 403 && method !== 'GET'))
        denied(status, setup ? 'setup' : 'lending')
      const message = error.response?.data?.message
      if (status === 401)
        throw new CatalogError(
          status,
          'Sign-in failed or expired. Check your username and password.',
        )
      if (status === 403)
        throw new CatalogError(
          status,
          setup
            ? 'You need setup permission to manage companies and branches.'
            : method === 'GET'
              ? 'You need catalog read permission to open lending masters.'
              : 'You need catalog write permission to make changes.',
        )
      throw new CatalogError(
        status,
        typeof message === 'string'
          ? message
          : status
            ? 'The API could not complete this request (' + status + ').'
            : 'Cannot reach the lending API. Check the connection and API configuration.',
      )
    }
  }
  async function list(master: Master, params: Filters, signal?: AbortSignal) {
    const { value, more } = await send(master.resource, 'GET', signal, params)
    const parsed = master.schema.array().safeParse(value)
    if (!parsed.success)
      throw new CatalogError(0, 'The list format does not match this master.')
    if (more !== 'true' && more !== 'false')
      throw new CatalogError(
        0,
        'Missing X-Has-More. Check the API response headers or proxy.',
      )
    return { rows: parsed.data, more: more === 'true' }
  }
  async function detail(master: Master, id: string, signal: AbortSignal) {
    const { value } = await send(
      master.resource + '/' + encodeURIComponent(id),
      'GET',
      signal,
    )
    return master.schema.parse(value)
  }
  async function save(master: Master, data: unknown, id?: string) {
    const path = master.resource + (id ? '/' + encodeURIComponent(id) : '')
    const { value } = await send(path, id ? 'PUT' : 'POST', undefined, undefined, data)
    return master.schema.parse(value)
  }
  async function changeStatus(resource: Resource, id: string, active: boolean) {
    await send(
      resource + '/' + encodeURIComponent(id) + '/active',
      'PATCH',
      undefined,
      undefined,
      { active },
    )
  }
  async function verify(resource: string, signal: AbortSignal) {
    const { value } = await send(resource, 'GET', signal, { offset: 0, limit: 1 })
    if (!Array.isArray(value))
      throw new CatalogError(0, 'Unexpected sign-in response. Check the API connection.')
  }
  return { list, detail, save, changeStatus, verify }
}
export type Catalog = ReturnType<typeof createCatalog>
