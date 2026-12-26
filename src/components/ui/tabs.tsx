import { Tabs } from '@base-ui/react/tabs'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type Tab = { id: string; label: string; content: ReactNode; keepMounted?: boolean }
type Props = {
  label: string
  tabs: Tab[]
  value?: string
  onChange?: (value: string) => void
}

export function TabGroup({ label, tabs, value, onChange }: Props) {
  return (
    <Tabs.Root
      defaultValue={tabs[0]?.id}
      value={value}
      onValueChange={(next) => {
        if (typeof next === 'string') onChange?.(next)
      }}
    >
      <Tabs.List
        aria-label={label}
        className="mb-5 flex gap-5 overflow-x-auto border-b border-border"
      >
        {tabs.map((tab) => (
          <Tabs.Tab
            key={tab.id}
            value={tab.id}
            className={cn(
              'shrink-0 border-b-2 border-transparent py-3 font-medium text-muted-foreground',
              'data-active:border-brand-ink data-active:text-brand-ink focus-visible:-outline-offset-2',
            )}
          >
            {tab.label}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      {tabs.map((tab) => (
        <Tabs.Panel
          key={tab.id}
          value={tab.id}
          keepMounted={tab.keepMounted}
        >
          {tab.content}
        </Tabs.Panel>
      ))}
    </Tabs.Root>
  )
}
