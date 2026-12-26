import './workspace-tabs.css'
import { createElement, useEffect, useRef, useState, useLayoutEffect } from 'react'
import { ContextMenu as Context } from '@base-ui/react/context-menu'
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Ellipsis,
  Layers,
  Maximize2,
  Minimize2,
  Pin,
  PinOff,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react'
import { useWorkspace } from '@/app/workspace'
import { Menu } from '@/components/ui/menu'
import { ConfirmDialog, Modal } from '@/components/ui/overlay'
import { closeTargets, iconOf, titleOf } from '../content/tabs'
import { useTabs } from '../hooks/use-tabs'
import { useTabNavigation } from '../hooks/use-navigation'
import type { Tab, TabId } from '../types'

function showSwitcher(switcher: boolean) {
  useTabs.setState({ switcher })
}
function toggleFocus() {
  useTabs.setState((s) => ({ focus: !s.focus }))
}

function useTabKeys() {
  const { cycle, close, active, reopen } = useTabNavigation()
  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      )
        return
      const { focus, enabled, togglePin } = useTabs.getState()
      if (
        !enabled ||
        document.querySelector('[role="dialog"],[role="menu"],[role="listbox"]')
      )
        return
      if (event.key === 'Escape' && focus) {
        toggleFocus()
        return
      }
      if (!event.altKey) return
      const actions: Record<string, () => void> = {
        j: () => cycle(-1),
        k: () => cycle(1),
        w: () => close(active),
        r: reopen,
        i: () => togglePin(active),
        m: () => showSwitcher(true),
        f: toggleFocus,
      }
      const run = actions[event.key.toLowerCase()]
      if (run) {
        event.preventDefault()
        run()
      }
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [active, cycle, close, reopen])
}

function useTabActions(tab: Tab) {
  const { close, reopen } = useTabNavigation()
  const { tabs, togglePin, closed } = useTabs()
  const { id, pinned } = tab
  return [
    {
      label: pinned ? 'Unpin tab' : 'Pin tab',
      icon: pinned ? <PinOff size={15} /> : <Pin size={15} />,
      onSelect: () => togglePin(id),
    },
    {
      label: 'Close tab',
      icon: <X size={15} />,
      disabled: pinned,
      onSelect: () => close(id),
    },
    {
      label: 'Close other tabs',
      disabled: !closeTargets(tabs, id, 'others').length,
      onSelect: () => close(id, 'others'),
    },
    {
      label: 'Close tabs to the right',
      disabled: !closeTargets(tabs, id, 'right').length,
      onSelect: () => close(id, 'right'),
    },
    {
      label: 'Reopen closed tab',
      icon: <RotateCcw size={15} />,
      disabled: !closed.length,
      onSelect: reopen,
    },
  ]
}

function WorkspaceTab({
  tab,
  dragged,
  onDrag,
}: {
  tab: Tab
  dragged?: TabId
  onDrag: (id?: TabId) => void
}) {
  const { id, pinned } = tab
  const actions = useTabActions(tab)
  const { active, go, close } = useTabNavigation()
  const { dirty, togglePin, move, tabs } = useTabs()
  const button = useRef<HTMLButtonElement>(null)
  const selected = active === id
  const name = titleOf(id)

  useEffect(() => {
    if (selected && button.current) {
      const parent = button.current.closest('.workspace-tab-list')
      if (parent) {
        const box = button.current.getBoundingClientRect(),
          bounds = parent.getBoundingClientRect()
        if (box.right > bounds.right - 26)
          parent.scrollLeft += box.right - bounds.right + 30
        else if (box.left < bounds.left) parent.scrollLeft += box.left - bounds.left - 12
      }
    }
  }, [selected, tabs])
  return (
    <Context.Root>
      <Context.Trigger
        className="workspace-tab"
        data-current={selected}
        data-pinned={pinned}
        data-dragging={dragged === id}
        draggable
        onDragStart={(e) => {
          e.dataTransfer.effectAllowed = 'move'
          e.dataTransfer.setData('text/plain', id)
          onDrag(id)
        }}
        onDragEnd={() => onDrag()}
        onDragOver={(e) => {
          if (dragged && tabs.find((t) => t.id === dragged)?.pinned === pinned)
            e.preventDefault()
        }}
        onDrop={(e) => {
          e.preventDefault()
          if (dragged) move(dragged, id)
          onDrag()
        }}
        onMouseDown={(e) => {
          if (e.button === 1) e.preventDefault()
        }}
        onAuxClick={(e) => {
          if (e.button === 1) {
            e.preventDefault()
            close(id)
          }
        }}
      >
        <button
          ref={button}
          role="tab"
          aria-selected={selected}
          aria-label={name}
          aria-controls="workspace-content"
          title={name + ' · Double-click to ' + (pinned ? 'unpin' : 'pin')}
          onClick={() => go(id)}
          onDoubleClick={() => togglePin(id)}
          onKeyDown={(e) => {
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Delete'].includes(e.key))
              return
            e.preventDefault()
            if (e.key === 'Delete') {
              close(id)
              return
            }
            const index = tabs.indexOf(tab)
            const next =
              e.key === 'Home'
                ? 0
                : e.key === 'End'
                  ? tabs.length - 1
                  : (index + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) %
                    tabs.length
            const target = tabs[next]
            if (e.shiftKey) move(id, target.id)
            else {
              button.current
                ?.closest('.workspace-tab-list')
                ?.querySelectorAll<HTMLButtonElement>('[role=tab]')
                .item(next)
                ?.focus()
              go(target.id)
            }
          }}
        >
          {createElement(iconOf(id), { size: 15 })}
          <span>{name}</span>
          {dirty.includes(id) && (
            <i
              className="tab-dirty"
              title="Unsaved changes"
              aria-label="Unsaved changes"
            />
          )}
        </button>
        <button
          className="tab-end"
          title={(pinned ? 'Unpin ' : 'Close ') + name}
          aria-label={(pinned ? 'Unpin ' : 'Close ') + name + ' tab'}
          onClick={() => (pinned ? togglePin(id) : close(id))}
        >
          {pinned ? <Pin size={12} /> : <X size={13} />}
        </button>
      </Context.Trigger>
      <Context.Portal>
        <Context.Positioner
          className="z-60"
          sideOffset={4}
          collisionPadding={8}
        >
          <Context.Popup className="shell-menu tab-popup">
            <p>{name}</p>
            {actions.map((action) => (
              <Context.Item
                key={action.label}
                disabled={action.disabled}
                onClick={action.onSelect}
              >
                {action.icon}
                {action.label}
              </Context.Item>
            ))}
          </Context.Popup>
        </Context.Positioner>
      </Context.Portal>
    </Context.Root>
  )
}

function TabSwitcher() {
  const { tabs, closed, dirty, togglePin, move, switcher } = useTabs()
  const { active, go, close } = useTabNavigation()
  return (
    <Modal
      title="Open tabs"
      open={switcher}
      onOpenChange={showSwitcher}
    >
      <div className="tab-switcher">
        {tabs.map(({ id, pinned }, i) => {
          const name = titleOf(id)
          return (
            <div
              key={id}
              data-current={id === active}
            >
              <button onClick={() => go(id)}>
                {createElement(iconOf(id), { size: 16 })}
                <span>{name}</span>
                {dirty.includes(id) && (
                  <i
                    className="tab-dirty"
                    title="Unsaved changes"
                  />
                )}
              </button>
              <button
                disabled={tabs[i - 1]?.pinned !== pinned}
                aria-label={'Move ' + name + ' up'}
                onClick={() => move(id, tabs[i - 1].id)}
              >
                <ChevronUp size={15} />
              </button>
              <button
                disabled={tabs[i + 1]?.pinned !== pinned}
                aria-label={'Move ' + name + ' down'}
                onClick={() => move(id, tabs[i + 1].id)}
              >
                <ChevronDown size={15} />
              </button>
              <button
                aria-label={(pinned ? 'Unpin ' : 'Pin ') + name}
                onClick={() => togglePin(id)}
              >
                {pinned ? <PinOff size={15} /> : <Pin size={15} />}
              </button>
              <button
                disabled={pinned}
                aria-label={'Close ' + name}
                onClick={() => close(id)}
              >
                <X size={15} />
              </button>
            </div>
          )
        })}
        {closed.length > 0 && (
          <>
            <h3>Recently closed</h3>
            {closed.map((id) => (
              <div key={id}>
                <button onClick={() => go(id)}>
                  <RotateCcw size={14} />
                  {titleOf(id)}
                </button>
              </div>
            ))}
          </>
        )}
      </div>
    </Modal>
  )
}

export function WorkspaceTabs() {
  const { tabs, enabled, focus, switcher, confirm, dirty, cursor, trail } = useTabs()
  const { active, travel, remove } = useTabNavigation()
  const [dragged, setDragged] = useState<TabId>()
  const actions = useTabActions(
    tabs.find((t) => t.id === active) ?? { id: active, pinned: false },
  )
  useTabKeys()
  const hasEdits = dirty.length > 0
  const bar = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const row = bar.current
    const header = row?.previousElementSibling
    if (!row || !header) return
    const measure = () => {
      const offset =
        header.getBoundingClientRect().height +
        (parseFloat(getComputedStyle(header).top) || 0)
      row.style.setProperty('--header-offset', offset + 'px')
      row.parentElement?.style.setProperty(
        '--workspace-offset',
        offset + row.offsetHeight + 'px',
      )
    }
    const observer = new ResizeObserver(measure)
    observer.observe(header)
    observer.observe(row)
    measure()
    return () => {
      observer.disconnect()
      row.parentElement?.style.removeProperty('--workspace-offset')
    }
  }, [enabled, focus])
  useEffect(() => {
    if (!hasEdits) return
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault()
      e.returnValue = true
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [hasEdits])
  if (!enabled) return null
  return (
    <>
      <div
        ref={bar}
        className="workspace-tabs"
      >
        <button
          className="tab-tool history-tool"
          disabled={cursor <= 0}
          aria-label="Workspace back"
          title="Back"
          onClick={() => travel(-1)}
        >
          <ArrowLeft size={15} />
        </button>
        <button
          className="tab-tool history-tool"
          disabled={cursor >= trail.length - 1}
          aria-label="Workspace forward"
          title="Forward"
          onClick={() => travel(1)}
        >
          <ArrowRight size={15} />
        </button>
        <div
          role="tablist"
          aria-label="Workspace tabs"
          className="workspace-tab-list"
        >
          {tabs.map((tab) => (
            <WorkspaceTab
              key={tab.id}
              tab={tab}
              dragged={dragged}
              onDrag={setDragged}
            />
          ))}
        </div>
        <button
          className="tab-tool tab-add"
          title="New tab · Ctrl K"
          aria-label="New workspace tab"
          onClick={() => useWorkspace.getState().open('search')}
        >
          <Plus size={16} />
        </button>
        <button
          className="tab-tool tab-count"
          title="Open tabs · Alt M"
          aria-label={'Show open tabs, ' + tabs.length}
          onClick={() => showSwitcher(true)}
        >
          <Layers size={15} />
          <span className="mobile-tab-title">{titleOf(active)}</span>
          {dirty.includes(active) && (
            <i
              className="tab-dirty mobile-dirty"
              title="Unsaved changes"
            />
          )}
          <b>{tabs.length}</b>
          <ChevronDown size={12} />
        </button>
        <button
          className="tab-tool"
          title="Focus mode · Alt F"
          aria-label={focus ? 'Exit focus mode' : 'Enter focus mode'}
          onClick={toggleFocus}
        >
          {focus ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </button>
        <Menu
          trigger={
            <button
              className="tab-tool"
              aria-label="Tab actions"
            >
              <Ellipsis size={17} />
            </button>
          }
          items={actions}
        />
      </div>
      {switcher && <TabSwitcher />}
      <ConfirmDialog
        open={confirm.length > 0}
        title="Discard unsaved changes?"
        description={
          'Closing these tabs will discard edits in ' +
          confirm
            .filter((id) => dirty.includes(id))
            .map(titleOf)
            .join(', ') +
          '.'
        }
        confirmLabel="Discard edits"
        onOpenChange={(open) => {
          if (!open) useTabs.setState({ confirm: [] })
        }}
        onConfirm={() => remove(confirm, true)}
      />
    </>
  )
}
