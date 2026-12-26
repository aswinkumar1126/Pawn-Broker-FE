import { Search } from 'lucide-react'
import type { ReactNode } from 'react'
import { Input } from './input'

type Props = {
  query: string
  onSearch: (query: string) => void
  placeholder: string
  children?: ReactNode
}

export function FilterToolbar({ query, onSearch, placeholder, children }: Props) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <div className="relative min-w-0 flex-1 basis-52">
        <Search
          size={16}
          className="absolute top-3 left-3 text-muted-foreground"
        />
        <Input
          type="search"
          aria-label={placeholder}
          placeholder={placeholder}
          className="pl-9"
          value={query}
          onChange={(event) => onSearch(event.target.value)}
        />
      </div>
      {children}
    </div>
  )
}
