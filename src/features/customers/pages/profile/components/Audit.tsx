import {
  useDisplay,
  useDisplaySettings,
} from '@/features/settings/pages/appearance/hooks/use-display'
import type { Profile } from '../types'

export function Audit({ profile }: { profile: Profile }) {
  const format = useDisplay()
  const privacy = useDisplaySettings((s) => s.settings.privacy)
  const show = (text: string) => (privacy && text ? '••••••' : text || '—')
  return (
    <div className="ui-panel c360-table">
      <table aria-label="Audit history">
        <thead>
          <tr>
            <th>Time</th>
            <th>Employee</th>
            <th>Change</th>
            <th>Before</th>
            <th>After</th>
          </tr>
        </thead>
        <tbody>
          {profile.record.changes.map((item) => (
            <tr key={item.id}>
              <td>{format.timestamp(item.at)}</td>
              <td>{item.by}</td>
              <td>
                <strong>{item.title}</strong>
              </td>
              <td className="c360-wrap">{show(item.before)}</td>
              <td className="c360-wrap">{show(item.after)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
