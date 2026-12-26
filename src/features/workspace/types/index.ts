import type { Destination } from '@/components/app-shell/navigation'
export type TabId = Destination | `record:${string}` | `customer:${string}`
export type Tab = { id: TabId; pinned: boolean }
export type TabSession = { tabs: Tab[]; closed: TabId[]; recent: TabId[] }
