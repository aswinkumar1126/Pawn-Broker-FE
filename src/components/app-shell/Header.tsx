import {
  useDisplaySettings,
  togglePrivacy,
} from '@/features/settings/pages/appearance/hooks/use-display'
import { Menu as ActionMenu } from '@/components/ui/menu'
import { useTabs } from '@/features/workspace/hooks/use-tabs'
import { useTheme } from '@/theme/use-theme'
import { useState } from 'react'
import { useLocation } from '@tanstack/react-router'
import { Menu as Dropdown } from '@base-ui/react/menu'
import {
  LogOut,
  EyeOff,
  Bell,
  Plus,
  Building2,
  Check,
  ChevronDown,
  Menu,
  Palette,
  PanelLeft,
  Moon,
  Sun,
  ChevronsUpDown,
  Search,
  UserRound,
  Keyboard,
  CircleQuestionMark,
} from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { useAccount, disconnect } from '@/features/auth/pages/login/hooks/use-session'
import { branches, type Branch } from '@/app/demo'
import { useWorkspace } from '@/app/workspace'
import { ModeMenu } from '@/features/personal/components/ModeMenu'
import { ConfirmDialog } from '@/components/ui/overlay'

function BranchSelector() {
  const { branch, setBranch } = useWorkspace()
  const path = useLocation({ select: (l) => l.pathname })
  const dirty = useTabs((s) => s.dirty.length > 0)
  const [next, setNext] = useState<Branch | null>(null)
  function choose(item: Branch) {
    if (item === branch) return
    if (dirty || path === '/loans/new' || path === '/printers') setNext(item)
    else setBranch(item)
  }
  return (
    <>
      <Dropdown.Root>
        <Dropdown.Trigger
          aria-label={'Select branch, ' + branch.name}
          className="branch-trigger"
        >
          <span className="branch-mark">
            <Building2 size={18} />
          </span>
          <span className="branch-label">
            <small>Current branch</small>
            {branch.name}
          </span>
          <ChevronsUpDown size={15} />
        </Dropdown.Trigger>
        <Dropdown.Portal>
          <Dropdown.Positioner
            className="z-40"
            sideOffset={10}
            align="start"
          >
            <Dropdown.Popup className="shell-menu branch-menu">
              <p>Switch branch</p>
              {branches.map((item) => (
                <Dropdown.Item
                  key={item.name}
                  data-active={item === branch}
                  onClick={() => choose(item)}
                >
                  <Building2 size={16} />
                  {item.name}
                  {item === branch && (
                    <Check
                      size={16}
                      className="ml-auto text-brand-ink"
                    />
                  )}
                </Dropdown.Item>
              ))}
            </Dropdown.Popup>
          </Dropdown.Positioner>
        </Dropdown.Portal>
      </Dropdown.Root>
      <ConfirmDialog
        open={!!next}
        onOpenChange={() => setNext(null)}
        title="Switch branch?"
        description={
          dirty
            ? 'Switching branches discards unsaved edits in all open tabs.'
            : path === '/printers'
              ? 'Switching branches discards unsaved printer and template edits.'
              : 'Changing the branch resets this sample loan form.'
        }
        confirmLabel="Switch branch"
        onConfirm={() => {
          if (next) setBranch(next)
        }}
      />
    </>
  )
}

function ProfileMenu() {
  const operator = useAccount()
  const cache = useQueryClient()
  const privacy = useDisplaySettings((s) => s.settings.privacy)
  const open = useWorkspace((state) => state.open)
  return (
    <ActionMenu
      trigger={
        <button
          type="button"
          className="profile-trigger"
          aria-label="User menu"
        >
          <span className="operator-avatar">{operator.initials}</span>
          <span className="operator-name">
            {operator.name}
            <small>{operator.role}</small>
          </span>
          <ChevronDown size={15} />
        </button>
      }
      header={
        <div className="account-info">
          <span className="operator-avatar">{operator.initials}</span>
          <span className="operator-name">
            {operator.name}
            <small>{operator.role}</small>
          </span>
        </div>
      }
      items={[
        {
          label: 'My profile',
          icon: <UserRound size={16} />,
          onSelect: () => open('profile'),
        },
        {
          label: 'Theme settings',
          icon: <Palette size={16} />,
          onSelect: () => open('theme'),
        },
        {
          label: privacy ? 'Turn off privacy mode' : 'Turn on privacy mode',
          icon: <EyeOff size={16} />,
          onSelect: togglePrivacy,
        },
        {
          label: 'Keyboard shortcuts',
          icon: <Keyboard size={16} />,
          onSelect: () => open('shortcuts'),
        },
        {
          label: 'Sign out',
          icon: <LogOut size={16} />,
          onSelect: () => {
            if (
              !useTabs.getState().dirty.length ||
              window.confirm('Discard unsaved edits and sign out?')
            )
              disconnect(cache)
          },
        },
      ]}
    />
  )
}

export function Header() {
  const compact = useTheme((state) => state.options.sidebarMode !== 'Expanded')
  const { branch, read, open, toggleSidebar } = useWorkspace()
  const { dark, update } = useTheme()
  const modeLabel = dark ? 'Switch to light mode' : 'Switch to dark mode'
  const unread = branch.alerts.filter((loan) => !read.includes(loan.reference)).length
  return (
    <header className="workspace-header">
      <button
        className="shell-icon desktop-toggle"
        aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'}
        onClick={toggleSidebar}
      >
        <PanelLeft />
      </button>
      <button
        className="shell-icon mobile-toggle"
        aria-label="Open navigation"
        onClick={() => open('navigation')}
      >
        <Menu />
      </button>
      <BranchSelector />
      <button
        className="workspace-search"
        aria-label="Search workspace"
        onClick={() => open('search')}
      >
        <Search size={17} />
        <span>Search records, pages, actions…</span>
        <kbd>Ctrl K</kbd>
      </button>
      <button
        className="shell-icon action-launcher"
        title="Quick actions"
        aria-label="Open quick actions"
        onClick={() => open('actions')}
      >
        <Plus />
      </button>
      <div className="header-actions">
        <ModeMenu />
        <button
          className="shell-icon"
          aria-label="Help for this page"
          title="Help for this page (Alt H)"
          onClick={() => open('help')}
        >
          <CircleQuestionMark />
        </button>
        <button
          className="shell-icon mode-toggle"
          aria-label={modeLabel}
          title={modeLabel}
          onClick={() => update({ mode: dark ? 'light' : 'dark' })}
        >
          {dark ? <Sun /> : <Moon />}
        </button>
        <button
          className="shell-icon theme-button"
          aria-label="Theme settings"
          title="Theme settings"
          onClick={() => open('theme')}
        >
          <Palette />
        </button>
        <button
          className="shell-icon"
          aria-label={`Notifications, ${unread} unread`}
          title="Notifications"
          onClick={() => open('notifications')}
        >
          <Bell />
          {unread > 0 && <span className="notification-count">{unread}</span>}
        </button>
      </div>
      <ProfileMenu />
    </header>
  )
}
