export type Mode = 'Create' | 'Edit' | 'Read only' | 'Approval'
export type FieldRule<T> = {
  label: string
  section: string
  visible?: (values: T) => boolean
  required?: boolean
  wide?: boolean
  roles?: string[]
}
export type Rules<T> = Partial<Record<keyof T, FieldRule<T>>>
export type Change = { label: string; before: string; after: string }
