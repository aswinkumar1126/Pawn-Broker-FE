import { createContext } from 'react'
import type { TabId } from '../types'
export const TabContext = createContext<TabId | null>(null)
