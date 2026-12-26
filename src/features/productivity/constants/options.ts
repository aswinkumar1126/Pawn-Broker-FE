import { storagePrefix } from '@/app/storage'
import type { Operation } from '../types'
export const operations: Operation[] = [
  'Simple interest',
  'Percentage',
  'Add',
  'Subtract',
  'Multiply',
  'Divide',
]
export const lockKey = storagePrefix + 'screen-lock.v1'
export const delays = [1, 5, 10, 15, 30, 60]
