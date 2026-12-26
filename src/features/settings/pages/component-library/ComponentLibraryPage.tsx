import { OverlayExamples } from './components/OverlayExamples'
import { LoanTools } from './components/LoanTools'
import { customers } from './content/samples'
import { lazy, Suspense, useState } from 'react'
import { PageHeader } from '@/components/ui/page-header'
import { TabGroup } from '@/components/ui/tabs'
import { CommandPalette } from '@/components/ui/command-palette'
import { DataState } from '@/components/ui/data-state'
import { EntryExample } from '@/features/loans/pages/new-gold-loan/components/EntryExample'
import { ControlExamples } from './components/ControlExamples'

const Register = lazy(async () => ({
  default: (await import('./components/Register')).Register,
}))
const tabs = [
  {
    id: 'form',
    label: 'Loan form',
    content: <EntryExample customers={customers} />,
    keepMounted: true,
  },
  {
    id: 'register',
    label: 'Data grid',
    content: (
      <Suspense fallback={<DataState state="loading" />}>
        <Register />
      </Suspense>
    ),
  },
  { id: 'tools', label: 'Loan tools', content: <LoanTools /> },
  { id: 'overlays', label: 'Overlays', content: <OverlayExamples /> },
  { id: 'states', label: 'Controls & feedback', content: <ControlExamples /> },
]

export function ComponentLibraryPage() {
  const [section, setSection] = useState('form')
  const actions = tabs.map((tab) => ({ name: tab.label, run: () => setSection(tab.id) }))
  return (
    <main>
      {' '}
      <PageHeader
        title="Component library"
        description="Try the controls with sample data. Your edits stay on this page."
        actions={<CommandPalette actions={actions} />}
      />
      <TabGroup
        label="Component examples"
        tabs={tabs}
        value={section}
        onChange={setSection}
      />
    </main>
  )
}
