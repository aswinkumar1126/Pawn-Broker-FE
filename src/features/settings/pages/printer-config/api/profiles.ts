import { operator, type Branch } from '@/app/demo'
import { storagePrefix } from '@/app/storage'
import { starter } from '../content/templates'
import {
  templatesSchema,
  type Template,
  profileSchema,
  type Kind,
  type Profile,
} from '../types'

function key(branch: Branch, kind: Kind) {
  return [storagePrefix + 'printing.v1', operator.name, branch.name, kind].join(':')
}
export function readProfile(branch: Branch, kind: Kind): Profile {
  try {
    const raw = localStorage.getItem(key(branch, kind))
    if (raw) return profileSchema.parse(JSON.parse(raw))
  } catch {
    throw new Error(
      'Cannot load printer settings. Check browser storage before printing.',
    )
  }
  return starter(kind)
}
export function saveProfile(branch: Branch, kind: Kind, profile: Profile) {
  localStorage.setItem(key(branch, kind), JSON.stringify(profileSchema.parse(profile)))
}

export function readTemplates(branch: Branch, kind: Kind) {
  return templatesSchema.parse(
    JSON.parse(localStorage.getItem(key(branch, kind) + '.templates') ?? '[]'),
  )
}
export function saveTemplates(branch: Branch, kind: Kind, list: Template[]) {
  localStorage.setItem(
    key(branch, kind) + '.templates',
    JSON.stringify(templatesSchema.parse(list)),
  )
}
