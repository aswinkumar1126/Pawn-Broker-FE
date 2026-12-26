import { useTabId } from '@/features/workspace/hooks/use-navigation'
import { isPage } from '@/features/workspace/content/tabs'
import { guides } from '../content/guides'

export function useGuide() {
  const id = useTabId()
  if (id.startsWith('record:')) return guides.record
  return guides[isPage(id) ? id : 'customer']
}
