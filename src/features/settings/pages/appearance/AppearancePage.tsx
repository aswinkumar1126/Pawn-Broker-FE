import { useState } from 'react'
import type { Section } from './types'
import { AppearanceSections } from './components/AppearanceSections'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/ui/page-header'
import { useTheme } from '@/theme/use-theme'
import { ThemeControls } from './components/ThemeControls'
import { WorkspacePreview } from './components/WorkspacePreview'
import { useAppearance } from './hooks/use-appearance'
import './appearance.css'
import './components/personalization.css'

export function AppearancePage() {
  const [section, setSection] = useState<Section>('Theme')
  const preview = useTheme((state) => state.original)
  const persistent = useTheme((state) => state.persistent)
  const { reset } = useAppearance()
  return (
    <main className="appearance-page">
      <PageHeader
        title="Appearance"
        description={
          preview
            ? 'Previewing ' + preview.name + ' until you apply or cancel.'
            : persistent
              ? 'Your changes apply instantly and save in this browser.'
              : 'Storage unavailable. Changes apply to this session only.'
        }
        actions={
          <Button
            variant="outline"
            onClick={reset}
          >
            <RotateCcw size={15} />
            Reset defaults
          </Button>
        }
      />
      <AppearanceSections
        section={section}
        change={setSection}
      />
      <div className="settings-grid">
        <ThemeControls section={section} />
        <WorkspacePreview section={section} />
      </div>
    </main>
  )
}
