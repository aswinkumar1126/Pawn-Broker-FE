import { shortcuts } from '@/features/productivity/constants/shortcuts'
import { TabPreference } from '@/features/workspace/components/TabPreference'
import { useTheme } from '@/theme/use-theme'
import { Choice, Toggle, Tint, Slider } from './SettingControls'
import type { Section } from '../types'

export function WorkspaceControls({ section }: { section: Section }) {
  const options = useTheme((state) => state.options)
  if (section === 'Components')
    return (
      <>
        <div>
          <h2>Surfaces</h2>
          <p>Give cards and panels a consistent finish.</p>
          <Choice
            name="radius"
            label="Corner radius"
          />
          <Choice
            name="surface"
            label="Surface style"
          />
          <Choice
            name="shadow"
            label="Shadow"
          />
        </div>
        <div>
          <h2>Controls & text</h2>
          <Choice
            name="inputStyle"
            label="Input style"
          />
          <Choice
            name="buttonStyle"
            label="Primary buttons"
          />
          <Choice
            name="iconWeight"
            label="Icon stroke"
          />
          <Choice
            name="weight"
            label="Font weight"
          />
          <Choice
            name="tracking"
            label="Letter spacing"
          />
        </div>
        <div>
          <h2>Motion</h2>
          <p>Respects your device’s reduced motion setting.</p>
          <Choice
            name="speed"
            label="Animation speed"
          />
          <Choice
            name="transition"
            label="Page transition"
          />
        </div>
      </>
    )
  if (section === 'Dashboard')
    return (
      <>
        <div>
          <h2>Dashboard builder</h2>
          <p>
            Turn this off to use the standard overview. Your personal dashboards stay
            saved in this browser.
          </p>
          <Toggle
            name="dashboardBuilder"
            label="Enable dashboard builder"
          />
        </div>
        {options.dashboardBuilder && (
          <>
            <div>
              <h2>Personalization</h2>
              <p>Control which tools are available on the dashboard.</p>
              <Toggle
                name="dashboardLayouts"
                label="Multiple saved dashboards"
              />
              <Toggle
                name="dashboardArrange"
                label="Drag and resize widgets"
              />
              <Toggle
                name="dashboardKpis"
                label="Customize KPI cards"
              />
              <Toggle
                name="dashboardFullscreen"
                label="Fullscreen dashboard"
              />
            </div>
            <div>
              <h2>Analysis</h2>
              <p>Branch comparison and targets can be added as widgets from Customize.</p>
              <Toggle
                name="dashboardCompare"
                label="Period comparisons"
              />
              <Toggle
                name="dashboardCharts"
                label="Interactive charts"
              />
              <Toggle
                name="dashboardReports"
                label="Drill-down reports"
              />
              <Toggle
                name="dashboardBranches"
                label="Branch comparison"
              />
              <Toggle
                name="dashboardTargets"
                label="Target tracking"
              />
            </div>
          </>
        )}
      </>
    )
  if (section === 'Customers')
    return (
      <>
        <div>
          <h2>Customer profile</h2>
          <p>Choose what the customer page shows above its tabs.</p>
          <Toggle
            name="customerActions"
            label="Quick actions"
          />
          <Toggle
            name="customerAlerts"
            label="Customer alerts"
          />
          <Toggle
            name="customerSummary"
            label="Financial summary"
          />
        </div>
        <div>
          <h2>Sections</h2>
          <p>Overview, Loans and Transactions always stay. Hidden data is not deleted.</p>
          <Toggle
            name="customerJewellery"
            label="Jewellery section"
          />
          <Toggle
            name="customerDocuments"
            label="Documents section"
          />
          <Toggle
            name="customerTimeline"
            label="Timeline section"
          />
          <Toggle
            name="customerFollowUps"
            label="Follow-ups section"
          />
          <Toggle
            name="customerNotes"
            label="Notes section"
          />
          <Toggle
            name="customerApprovals"
            label="Approvals section"
          />
          <Toggle
            name="customerAudit"
            label="Audit history section"
          />
        </div>
      </>
    )
  if (section === 'Experience')
    return (
      <>
        <div>
          <h2>Working mode</h2>
          <p>
            Beginner explains each page and guides payments step by step. Expert fits more
            on the screen and adds quick entry.
          </p>
          <Choice
            name="experience"
            label="Mode"
          />
        </div>
        <div>
          <h2>Help and personal tools</h2>
          <Toggle
            name="contextHelp"
            label="Help buttons beside fields and figures"
          />
          <Toggle
            name="personalTools"
            label="My tools bar"
          />
          <Toggle
            name="dailyChecklist"
            label="Daily checklist progress"
          />
        </div>
      </>
    )
  if (section === 'Layout')
    return (
      <>
        <div>
          <h2>Navigation</h2>
          <p>Desktop settings leave mobile navigation in its drawer.</p>
          <Choice
            name="sidebarMode"
            label="Sidebar behavior"
          />
          <Choice
            name="sidebarStyle"
            label="Sidebar style"
          />
          <Slider
            name="sidebarWidth"
            label="Expanded width"
            min={180}
            max={320}
            step={4}
          />
        </div>
        <TabPreference />
        <div>
          <h2>Header</h2>
          <Choice
            name="headerStyle"
            label="Header style"
          />
          <Toggle
            name="stickyHeader"
            label="Sticky header"
          />
          <Toggle
            name="breadcrumbs"
            label="Show breadcrumbs"
          />
        </div>
        <div>
          <h2>Productivity tools</h2>
          <p>
            Choose shortcuts beside the breadcrumbs. Split requires workspace tabs. Hiding
            Lock keeps automatic locking active if configured.
          </p>
          {shortcuts.map(({ key, label }) => (
            <Toggle
              key={key}
              name={key}
              label={'Show ' + label}
            />
          ))}
        </div>
        <div>
          <h2>Page layout</h2>
          <Choice
            name="contentWidth"
            label="Content width"
          />
          {options.contentWidth === 'Custom' && (
            <Slider
              name="customWidth"
              label="Maximum width"
              min={720}
              max={1920}
              step={20}
            />
          )}
          <Choice
            name="spacing"
            label="Page spacing"
          />
          <Choice
            name="scrollbar"
            label="Scrollbars"
          />
        </div>
      </>
    )
  return (
    <>
      <div>
        <h2>Table layout</h2>
        <p>
          Applies to workspace grids and reports. Printed documents keep their own
          settings.
        </p>
        <Choice
          name="rowSize"
          label="Row height"
        />
        <Choice
          name="headerCase"
          label="Header case"
        />
        <Choice
          name="tableFont"
          label="Table font size"
        />
        <Choice
          name="padding"
          label="Cell padding"
        />
        <Choice
          name="alignNumbers"
          label="Numeric alignment"
        />
        <Toggle
          name="stickyColumns"
          label="Sticky column headers"
        />
      </div>
      <div>
        <h2>Rows & borders</h2>
        <Toggle
          name="stripes"
          label="Alternating rows"
        />
        <Toggle
          name="horizontalLines"
          label="Horizontal borders"
        />
        <Toggle
          name="verticalLines"
          label="Vertical borders"
        />
        <Toggle
          name="rowHover"
          label="Highlight on hover"
        />
        <Toggle
          name="highlightTotals"
          label="Highlight totals and subtotals"
        />
      </div>
      <div>
        <h2>Table colors</h2>
        <Choice
          name="headerTone"
          label="Header background"
        />
        {options.headerTone === 'Custom' && (
          <Tint
            name="headerColor"
            label="Header color"
          />
        )}
        <Tint
          name="selectionColor"
          label="Selected row"
        />
        <Tint
          name="negativeColor"
          label="Negative amounts"
        />
      </div>
    </>
  )
}
