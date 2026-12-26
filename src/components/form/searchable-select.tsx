import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Combobox } from '@base-ui/react/combobox'
import { Check, ChevronsUpDown, Plus, X, ListChecks } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Field } from './fields'

export type Choice = { id: string; label: string; detail?: string }
export type ComboActions = {
  addNew?: boolean
  onAddNew?: () => void
  clearable?: boolean
  disabled?: boolean
}
export type SelectProps<T extends Choice> = ComboActions & {
  label: string
  options: T[]
  error?: string
  placeholder?: string
} & (
    | { multiple?: false; value: T | null; onChange: (value: T | null) => void }
    | { multiple: true; value: T[]; onChange: (value: T[]) => void }
  )

export function SearchableSelect<T extends Choice>(props: SelectProps<T>) {
  const {
    options,
    label,
    error,
    placeholder = 'Search…',
    addNew = true,
    clearable = false,
    onAddNew,
    disabled,
  } = props
  const [open, setOpen] = useState(false)
  const selected = props.multiple ? props.value : props.value ? [props.value] : []
  const ids = new Set(selected.map((item) => item.id))
  const all = options.length > 0 && options.every((option) => ids.has(option.id))
  const shared = {
    items: options,
    disabled,
    open,
    onOpenChange: setOpen,
    itemToStringLabel: (item: T) => item.label,
    itemToStringValue: (item: T) => item.id,
    isItemEqualToValue: (a: T, b: T) => a.id === b.id,
    filter: (item: T, query: string) =>
      [item.label, item.id, item.detail]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  }
  const action =
    'flex items-center gap-1.5 rounded-md px-2 py-2 text-xs font-semibold text-brand-ink hover:bg-accent disabled:opacity-50'
  const controls = (
    <Field
      label={label}
      error={error}
    >
      {(attrs) => (
        <>
          <div className="relative">
            <Combobox.Input
              {...attrs}
              placeholder={
                props.multiple && selected.length
                  ? selected.length + ' selected'
                  : placeholder
              }
              render={<Input className={clearable ? 'pr-18' : 'pr-10'} />}
            />
            {clearable && !disabled && selected.length > 0 && (
              <Combobox.Clear
                aria-label={'Clear ' + label}
                className="absolute inset-y-0 right-9 px-2 text-muted-foreground"
              >
                <X size={15} />
              </Combobox.Clear>
            )}
            <Combobox.Trigger
              aria-label={'Choose ' + label}
              className="absolute inset-y-0 right-0 px-3 text-muted-foreground disabled:cursor-not-allowed"
            >
              <ChevronsUpDown size={16} />
            </Combobox.Trigger>
          </div>
          {props.multiple && selected.length > 0 && (
            <div
              className="flex flex-wrap gap-1"
              aria-live="polite"
            >
              {selected.map((item) => (
                <button
                  type="button"
                  disabled={disabled}
                  key={item.id}
                  aria-label={'Remove ' + item.label}
                  className="flex items-center gap-1 rounded-md bg-accent px-2 py-1 text-xs text-accent-foreground"
                  onClick={() =>
                    props.onChange(selected.filter((entry) => entry.id !== item.id))
                  }
                >
                  {item.label}
                  <X size={12} />
                </button>
              ))}
            </div>
          )}
          <Combobox.Portal>
            <Combobox.Positioner
              sideOffset={5}
              className="z-60"
            >
              <Combobox.Popup className="flex max-h-(--available-height) w-(--anchor-width) flex-col rounded-xl border border-border bg-card p-1 shadow-lg">
                <Combobox.Empty className="p-3 text-muted-foreground empty:hidden">
                  No matches
                </Combobox.Empty>
                <Combobox.List className="max-h-56 overflow-auto overscroll-contain">
                  {(item: T) => (
                    <Combobox.Item
                      key={item.id}
                      value={item}
                      className="flex cursor-pointer items-center gap-2 rounded-lg p-2 data-highlighted:bg-muted data-selected:text-brand-ink"
                    >
                      <span
                        className={cn(
                          'grid size-4 shrink-0 place-items-center',
                          props.multiple &&
                            'rounded border border-input has-[svg]:border-primary has-[svg]:bg-primary has-[svg]:text-primary-foreground',
                        )}
                      >
                        <Combobox.ItemIndicator>
                          <Check size={14} />
                        </Combobox.ItemIndicator>
                      </span>
                      <span className="min-w-0 wrap-anywhere">
                        {item.label}
                        {item.detail && (
                          <small className="block text-muted-foreground">
                            {item.detail}
                          </small>
                        )}
                      </span>
                    </Combobox.Item>
                  )}
                </Combobox.List>
                {(props.multiple || (addNew && onAddNew)) && (
                  <div
                    className="sticky bottom-0 flex shrink-0 flex-wrap justify-between border-t border-border bg-card pt-1"
                    onMouseDown={(event) => event.preventDefault()}
                  >
                    {props.multiple && (
                      <button
                        type="button"
                        className={action}
                        disabled={!options.length}
                        onClick={() => props.onChange(all ? [] : [...options])}
                      >
                        <ListChecks size={16} />
                        {all ? 'Deselect all' : 'Select all'}
                      </button>
                    )}
                    {addNew && onAddNew && (
                      <button
                        type="button"
                        className={action}
                        onClick={() => {
                          setOpen(false)
                          onAddNew()
                        }}
                      >
                        <Plus size={15} />
                        Add new
                      </button>
                    )}
                  </div>
                )}
              </Combobox.Popup>
            </Combobox.Positioner>
          </Combobox.Portal>
        </>
      )}
    </Field>
  )
  return props.multiple ? (
    <Combobox.Root<T, true>
      {...shared}
      multiple
      value={props.value}
      onValueChange={props.onChange}
    >
      {controls}
    </Combobox.Root>
  ) : (
    <Combobox.Root<T>
      {...shared}
      value={props.value}
      onValueChange={props.onChange}
    >
      {controls}
    </Combobox.Root>
  )
}
