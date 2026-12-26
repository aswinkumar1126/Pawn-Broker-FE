import { useRef, useState } from 'react'
import { Command } from 'cmdk'
import {
  ArrowUpRight,
  FilePlus2,
  Banknote,
  BookOpen,
  CircleDollarSign,
  RefreshCw,
  Clock3,
  EyeOff,
  HandCoins,
  Keyboard,
  Layers,
  Maximize2,
  Moon,
  PackageOpen,
  Palette,
  Pin,
  RotateCcw,
  Search,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import { useWorkspace } from '@/app/workspace'
import { usePayment } from '@/features/personal/hooks/use-payment'
import { useTheme } from '@/theme/use-theme'
import {
  useDisplay,
  togglePrivacy,
} from '@/features/settings/pages/appearance/hooks/use-display'
import { useLedgerEntries } from '@/features/accounting/pages/ledger/hooks/use-ledger-entries'
import { destinations, sections } from '@/components/app-shell/navigation'
import { useTabs } from '../hooks/use-tabs'
import { useTabNavigation } from '../hooks/use-navigation'
import { titleOf, iconOf, recordId, customerId } from '../content/tabs'
import './search.css'

const categories = [
  'All',
  'Actions',
  'Pages',
  'Customers',
  'Loans',
  'Transactions',
  'Tabs',
] as const
type Category = (typeof categories)[number]
type Result = {
  id: string
  label: string
  hint?: string
  terms?: string
  icon: LucideIcon
  run: () => void
  tab?: () => void
}

export function SearchPanel() {
  const format = useDisplay()
  const { branch, inspect, open } = useWorkspace()
  const { tabs, recent, closed, enabled, focus, togglePin } = useTabs()
  const { active, go, reopen } = useTabNavigation()
  const { dark, update } = useTheme()
  const entries = useLedgerEntries()
  const [scope, setScope] = useState<Category>('All')
  const [query, setQuery] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const alternate = useRef(false)
  const words = query.trim().toLowerCase().split(/\s+/)
  function action(
    label: string,
    icon: LucideIcon,
    run: () => void,
    hint?: string,
    terms?: string,
  ): Result {
    return {
      id: label,
      label,
      icon,
      hint,
      terms,
      run: () => {
        open(null)
        run()
      },
    }
  }
  const actions = [
    action('New gold loan', FilePlus2, () => go('/loans/new'), 'Alt N', 'create pledge'),
    action(
      'Repayment',
      Banknote,
      () => open('repayment'),
      'Collect',
      'payment collection',
    ),
    action('Redemption', PackageOpen, () => open('redemption'), 'Release', 'settlement'),
    action(
      'Interest payment',
      CircleDollarSign,
      () => usePayment.setState({ request: { kind: 'Interest payment' } }),
      'Collect',
    ),
    action(
      'Renew loan',
      RefreshCw,
      () => usePayment.setState({ request: { kind: 'Renewal' } }),
      'Extend',
      'renewal',
    ),
    action('Theme settings', Palette, () => open('theme'), 'Alt T', 'colors fonts'),
    action('Toggle privacy mode', EyeOff, togglePrivacy, 'Alt P', 'mask hide'),
    action(dark ? 'Switch to light mode' : 'Switch to dark mode', Moon, () =>
      update({ mode: dark ? 'light' : 'dark' }),
    ),
    action('Keyboard shortcuts', Keyboard, () => open('shortcuts'), '?'),
  ]
  if (enabled) {
    actions.push(
      action(
        'Show open tabs',
        Layers,
        () => useTabs.setState({ switcher: true }),
        'Alt M',
      ),
      action(
        focus ? 'Exit focus mode' : 'Enter focus mode',
        Maximize2,
        () => useTabs.setState({ focus: !focus }),
        'Alt F',
      ),
      action(
        tabs.find((t) => t.id === active)?.pinned ? 'Unpin tab' : 'Pin tab',
        Pin,
        () => togglePin(active),
        'Alt I',
      ),
    )
    if (closed.length)
      actions.push(action('Reopen closed tab', RotateCcw, reopen, 'Alt R'))
  }
  const groups: Record<Exclude<Category, 'All'> | 'Recent', Result[]> = {
    Recent:
      query || !enabled
        ? []
        : recent
            .filter((id) => id !== active)
            .slice(0, 3)
            .map((id) => ({
              id,
              label: titleOf(id),
              icon: Clock3,
              run: () => go(id),
              hint: 'Recent',
            })),
    Actions: actions,
    Pages: sections.flatMap((group) =>
      group.paths.map((id) => ({
        id,
        label: destinations[id],
        terms: group.name + ' ' + id,
        icon: iconOf(id),
        run: () => go(id),
      })),
    ),
    Customers: branch.loans.map((loan) => ({
      id: loan.customer.id,
      label: format.customer(loan.customer.label),
      hint: loan.customer.id,
      terms:
        loan.customer.label +
        ' ' +
        loan.customer.phone +
        ' ' +
        loan.customer.phone.replace(/\D/g, ''),
      icon: UserRound,
      run: () => inspect(loan),
      tab: () => go(customerId(loan.customer.id)),
    })),
    Loans: branch.loans.map((loan) => ({
      id: loan.reference,
      label: loan.reference + ' · ' + loan.item,
      terms:
        loan.customer.label +
        ' ' +
        loan.status +
        ' ' +
        loan.reference.replace('-', '') +
        ' ' +
        loan.packet.replace('-', ''),
      hint: loan.packet,
      icon: HandCoins,
      run: () => inspect(loan),
      tab: () => go(recordId(loan.reference)),
    })),
    Transactions: entries.map((entry) => ({
      id: entry.id,
      label: entry.type + ' · ' + entry.loan.reference,
      hint: format.money(entry.amount),
      terms: [
        entry.loan.customer.label,
        entry.status,
        entry.id,
        format.day(entry.date),
        entry.amount,
      ].join(' '),
      icon: BookOpen,
      run: () => inspect(entry.loan, entry),
      tab: () => go(recordId(entry.loan.reference)),
    })),
    Tabs: enabled
      ? tabs.map(({ id, pinned }) => ({
          id,
          label: titleOf(id),
          icon: iconOf(id),
          hint: id === active ? 'Current' : pinned ? 'Pinned' : 'Open',
          run: () => go(id),
        }))
      : [],
  }
  function choose(category: Category) {
    setScope(category)
    input.current?.focus()
  }
  return (
    <Command
      label="Workspace results"
      className="global-command"
      shouldFilter={false}
      loop
      onKeyDownCapture={(e) => {
        if (e.key === 'Enter') alternate.current = e.shiftKey
      }}
      onPointerDownCapture={() => {
        alternate.current = false
      }}
    >
      <div className="command-field">
        <Search size={18} />
        <Command.Input
          ref={input}
          autoFocus
          value={query}
          onValueChange={setQuery}
          className="min-w-0 flex-1 py-3 outline-none"
          aria-label="Search workspace records and commands"
          placeholder="Name, phone, loan ID or packet…"
        />
        <kbd>Esc</kbd>
      </div>
      <div
        className="command-filters"
        role="group"
        aria-label="Search categories"
      >
        {categories
          .filter((c) => enabled || c !== 'Tabs')
          .map((category) => (
            <button
              key={category}
              aria-pressed={category === scope}
              onClick={() => choose(category)}
            >
              {category}
            </button>
          ))}
      </div>
      <Command.List>
        <Command.Empty className="p-5 text-center">
          No results in {branch.name}
        </Command.Empty>
        {Object.entries(groups).map(([category, items]) => {
          if (scope !== 'All' && scope !== category) return null
          const results = items.filter((item) => {
            const haystack = [item.label, item.hint, item.terms].join(' ').toLowerCase()
            return words.every((word) => haystack.includes(word))
          })
          if (!results.length) return null
          return (
            <Command.Group
              heading={category}
              key={category}
            >
              {results.map(({ id, label, hint, icon: Icon, run, tab }) => (
                <Command.Item
                  key={id}
                  value={category + '-' + id}
                  onSelect={() => {
                    if (enabled && alternate.current && tab) tab()
                    else run()
                  }}
                >
                  <span className="command-symbol">
                    <Icon size={16} />
                  </span>
                  <span className="command-label">{label}</span>
                  {hint ? (
                    <small>{hint}</small>
                  ) : (
                    <ArrowUpRight
                      size={14}
                      className="ml-auto"
                    />
                  )}
                </Command.Item>
              ))}
            </Command.Group>
          )
        })}
      </Command.List>
      <div className="command-foot">
        <span>{branch.name}</span>
        <span>↑ ↓ Navigate</span>
        <span>↵ Open</span>
        {enabled && <span>Shift ↵ Open in tab</span>}
      </div>
    </Command>
  )
}
