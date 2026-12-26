import type { Catalog } from '../../../api/catalog'
import type { MasterRow } from '../../../types'
import { companies } from '../content/master'

// Company names are not joined onto branch rows. Fetch each page once for all selectors and grids.
export async function loadCompanies(client: Catalog, signal: AbortSignal) {
  const records: MasterRow[] = []
  while (!signal.aborted) {
    const page = await client.list(
      companies,
      { offset: records.length, limit: 200 },
      signal,
    )
    records.push(...page.rows)
    if (!page.more) return records
    if (!page.rows.length)
      throw new Error('Invalid company pagination. Refresh the directory.')
  }
  throw new DOMException('Cancelled', 'AbortError')
}
