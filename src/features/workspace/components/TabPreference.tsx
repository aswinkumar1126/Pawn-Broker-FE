import { Switch } from '@/components/ui/choice'
import { useTabs } from '../hooks/use-tabs'
export function TabPreference() {
  const { enabled, setEnabled, dirty } = useTabs()
  const locked = enabled && dirty.length > 0
  return (
    <div>
      <h2>Workspace tabs</h2>
      <p>
        {locked
          ? 'Save or discard open edits before turning tabs off.'
          : 'Keep pages open with their own filters and scroll positions. Restore tabs on refresh in this browser session.'}
      </p>
      <div className="setting-toggle">
        <Switch
          label="Show workspace tabs"
          checked={enabled}
          disabled={locked}
          onCheckedChange={setEnabled}
        />
      </div>
    </div>
  )
}
