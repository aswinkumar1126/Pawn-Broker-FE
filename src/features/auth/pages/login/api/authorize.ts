import { CatalogError, type Catalog } from '@/features/masters/api/catalog'
import { checks, setupPaths } from '../constants/access'

// Spring Basic protects each collection. Only a successful authorized read grants access.
export async function authorize(client: Catalog, path: string, signal: AbortSignal) {
  const first = setupPaths.includes(path) ? 'companies' : 'items'
  for (const resource of new Set([first, ...checks])) {
    try {
      await client.verify(resource, signal)
      return
    } catch (error) {
      if (!(error instanceof CatalogError) || error.status !== 403) throw error
    }
  }
  throw new CatalogError(
    403,
    'Your account needs access to organization, catalog, customer or pawn records. Contact your administrator.',
  )
}
