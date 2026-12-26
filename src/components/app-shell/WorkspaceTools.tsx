import { Link } from '@tanstack/react-router'
import { Bookmark, BookmarkPlus, BookmarkCheck, X } from 'lucide-react'
import { usePreference } from '@/app/use-preference'
import { destinations, type Destination } from './navigation'

const products = [
  { label: 'Loans', to: '/' },
  { label: 'Accounts', to: '/ledger' },
  { label: 'Admin', to: '/appearance' },
] as const

export function ProductSwitcher({ path, close }: { path: string; close: () => void }) {
  const current =
    path === '/ledger'
      ? 'Accounts'
      : ['/appearance', '/printers', '/components'].includes(path)
        ? 'Admin'
        : 'Loans'
  return (
    <div
      className="product-switch"
      role="group"
      aria-label="Switch workspace"
    >
      {products.map(({ label, to }) => (
        <Link
          key={label}
          to={to}
          onClick={close}
          data-selected={current === label}
        >
          {label}
        </Link>
      ))}
    </div>
  )
}

export function Bookmarks({ path, close }: { path: Destination; close: () => void }) {
  const [links, save] = usePreference<Destination[]>(
    'bookmarks',
    [],
    (value) =>
      Array.isArray(value) &&
      value.every(
        (item) => typeof item === 'string' && Object.hasOwn(destinations, item),
      ),
  )
  const pinned = links.includes(path)
  const remove = (to: Destination) => save(links.filter((item) => item !== to))
  if (!Object.hasOwn(destinations, path)) return null
  return (
    <div className="side-bookmarks">
      <div className="nav-category">Bookmarks</div>
      {links.map((to) => (
        <div
          key={to}
          className="flex items-center"
        >
          <Link
            className="nav-item"
            to={to}
            activeOptions={{ exact: true }}
            onClick={close}
          >
            <Bookmark />
            {destinations[to]}
          </Link>
          <button
            aria-label={'Remove bookmark ' + destinations[to]}
            onClick={() => remove(to)}
          >
            <X size={14} />
          </button>
        </div>
      ))}
      {!pinned && (
        <button
          className="nav-item"
          onClick={() => save([...links, path])}
        >
          <BookmarkPlus />
          <span>Bookmark this page</span>
        </button>
      )}
      {pinned && (
        <span className="sr-only">
          <BookmarkCheck />
          Page bookmarked
        </span>
      )}
    </div>
  )
}
