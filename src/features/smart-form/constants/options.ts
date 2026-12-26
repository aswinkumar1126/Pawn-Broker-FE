import type { Mode } from '../types'
export const modes: Mode[] = ['Create', 'Edit', 'Read only', 'Approval']
export const formKeys = { '/loans/new': 'loan', '/components': 'gallery' } as const
