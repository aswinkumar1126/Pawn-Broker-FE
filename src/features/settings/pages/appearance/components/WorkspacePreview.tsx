import { visibleShortcuts } from '@/features/productivity/constants/shortcuts'
import { useTabs } from '@/features/workspace/hooks/use-tabs'
import { useDisplay } from '@/features/settings/pages/appearance/hooks/use-display'
import './preview.css'
import { DisplaySample } from './DisplaySample'
import { useState } from 'react'
import {
  Monitor,
  Tablet,
  Smartphone,
  Plus,
  ArrowUpRight,
  RefreshCw,
  Search,
  Bell,
  Menu,
} from 'lucide-react'
import { Brand } from '@/components/ui/brand'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/input'
import { useTheme } from '@/theme/use-theme'
import { navigation, loans } from '../content/preview'
import type { PreviewSize, Section } from '../types'
import { Trend } from './Trend'
import { TableSample } from './TableSample'

function DashboardSample() {
  const format = useDisplay()
  return (
    <>
      <div className="figures">
        <div className="sample-panel">
          <span>Loan portfolio</span>
          <strong>{format.money(2485000)}</strong>
        </div>
        <div className="sample-panel">
          <span>Active loans</span>
          <strong>
            148{' '}
            <small>
              <ArrowUpRight size={12} />
              8.2%
            </small>
          </strong>
        </div>
      </div>
      <Trend />
      <div className="recent sample-panel">
        <strong>Recent loans</strong>
        {loans.map((loan) => (
          <div
            key={loan.reference}
            className="loan"
          >
            <span>{format.customer(loan.name)}</span>
            <span>{loan.reference}</span>
            <b>{format.money(loan.amount)}</b>
            <small>{loan.status}</small>
          </div>
        ))}
      </div>
    </>
  )
}
function ComponentSample({ onCancel }: { onCancel: () => void }) {
  const format = useDisplay()
  const [saved, setSaved] = useState(false)
  return (
    <form
      className="sample-panel component-sample"
      onChange={() => setSaved(false)}
      onReset={() => {
        setSaved(false)
        onCancel()
      }}
      onSubmit={(event) => {
        event.preventDefault()
        setSaved(true)
      }}
    >
      <div className="flex items-center gap-3">
        <span className="sample-avatar">AR</span>
        <div>
          <strong>{format.customer('Ananya Rao')}</strong>
          <div className="text-xs text-muted-foreground">GL-2048 · Active loan</div>
        </div>
      </div>
      <label>
        Loan amount
        <Input
          key={format.money(82500)}
          defaultValue={format.money(82500)}
          aria-label="Sample loan amount"
        />
      </label>
      <label>
        Payment mode
        <Select aria-label="Sample payment mode">
          <option>Bank transfer</option>
          <option>Cash</option>
        </Select>
      </label>
      <div className="flex flex-wrap gap-2">
        <Button
          type="reset"
          variant="outline"
          size="sm"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
        >
          Save loan
        </Button>
      </div>
      {saved && <small role="status">Saved in this preview only</small>}
    </form>
  )
}

function LoanPreview({ components }: { components: boolean }) {
  const [editing, setEditing] = useState(components)
  return (
    <>
      <div className="sample-heading">
        <h3>{editing ? 'Loan details' : 'Overview'}</h3>
        <Button onClick={() => setEditing(!editing)}>
          {!editing && <Plus size={14} />}
          {editing ? 'Overview' : 'New loan'}
        </Button>
      </div>
      {editing ? (
        <ComponentSample onCancel={() => setEditing(components)} />
      ) : (
        <DashboardSample />
      )}
    </>
  )
}

export function WorkspacePreview({ section }: { section: Section }) {
  const [size, setSize] = useState<PreviewSize>('desktop')
  const [replay, setReplay] = useState(0)
  const { font, textSize, density, options } = useTheme()
  const showTabs = useTabs((s) => s.enabled)
  const shortcuts = section === 'Layout' ? visibleShortcuts(options, showTabs) : []
  const table = section === 'Tables'
  return (
    <section className="surface preview">
      <div className="preview-head">
        <h2>
          <i className="live-dot" />
          Live preview
        </h2>
        <div
          className="switcher"
          role="group"
          aria-label="Preview size"
        >
          {(['desktop', 'tablet', 'mobile'] as const).map((device, i) => {
            const Icon = [Monitor, Tablet, Smartphone][i]
            return (
              <button
                key={device}
                aria-label={device + ' preview'}
                title={device + ' preview'}
                aria-pressed={size === device}
                onClick={() => setSize(device)}
              >
                <Icon size={16} />
              </button>
            )
          })}
        </div>
      </div>
      <div className="stage">
        <div className={'sample-frame ' + size}>
          <div
            className="sample"
            data-view={section}
          >
            {!table && (
              <aside>
                <Brand />
                {navigation.map(({ name, icon: Icon }) => (
                  <span key={name}>
                    <Icon size={15} />
                    <span>{name}</span>
                  </span>
                ))}
              </aside>
            )}
            <div className="sample-body">
              <div className="sample-bar">
                <Menu size={14} />
                <span>T. Nagar</span>
                <Search size={14} />
                <Bell size={14} />
                <b>AK</b>
              </div>
              {showTabs && section === 'Layout' && (
                <div
                  className="flex flex-wrap items-center gap-2 border-b border-border bg-card px-3 py-1 text-2xs text-muted-foreground"
                  aria-hidden="true"
                >
                  <span className="rounded-md bg-accent px-2 py-1 font-semibold text-accent-foreground">
                    Dashboard
                  </span>
                  <span>Loans</span>
                  <Plus size={12} />
                </div>
              )}
              <div
                className="sample-main"
                key={section + replay + options.transition + options.speed}
              >
                {(options.breadcrumbs || shortcuts.length > 0) && (
                  <div className="sample-path flex flex-wrap items-center gap-2">
                    {options.breadcrumbs && (
                      <span>
                        Workspace &nbsp; / &nbsp;{' '}
                        {table
                          ? 'Reports'
                          : section === 'Dashboard'
                            ? 'Dashboard'
                            : 'Loans'}
                      </span>
                    )}
                    {shortcuts.length > 0 && (
                      <span
                        className="ml-auto flex gap-2 rounded-lg border border-border bg-card px-2 py-1"
                        aria-hidden="true"
                      >
                        {shortcuts.map(({ key, icon: Icon }) => (
                          <Icon
                            key={key}
                            size={13}
                          />
                        ))}
                      </span>
                    )}
                  </div>
                )}
                {section === 'Regional' || section === 'Privacy' ? (
                  <DisplaySample />
                ) : section === 'Dashboard' ? (
                  <>
                    <div className="sample-heading">
                      <h3>Branch overview</h3>
                      {options.dashboardBuilder && (
                        <span className="text-xs text-brand-ink">Customize</span>
                      )}
                    </div>
                    {options.dashboardBuilder && (
                      <div className="mb-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                        {options.dashboardLayouts && <span>Saved layouts</span>}
                        {options.dashboardArrange && <span>Arrange</span>}
                        {options.dashboardFullscreen && <span>Fullscreen</span>}
                      </div>
                    )}
                    <DashboardSample />
                    {options.dashboardBuilder && (
                      <div className="figures">
                        {options.dashboardBranches && (
                          <div className="sample-panel">Branch comparison</div>
                        )}
                        {options.dashboardTargets && (
                          <div className="sample-panel">Target vs achievement</div>
                        )}
                      </div>
                    )}
                  </>
                ) : table ? (
                  <TableSample />
                ) : (
                  <LoanPreview components={section === 'Components'} />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="caption">
        <span>
          {font} · {textSize} · {density}
        </span>
        {section === 'Components' ? (
          <button onClick={() => setReplay((v) => v + 1)}>
            <RefreshCw size={12} /> Replay
          </button>
        ) : (
          <span>Sample data</span>
        )}
      </div>
    </section>
  )
}
