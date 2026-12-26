import type { ReactNode } from 'react'
import './compact-entry.css'
import './master-workspace.css'

type MasterWorkspaceProps = {
  listTitle: string
  form?: ReactNode
  actions?: ReactNode
  toolbar?: ReactNode
  children: ReactNode
}

/** Pass the entry panel as form and the records grid as children. Omit form for a full-width list. */
export function MasterWorkspace({
  listTitle,
  form,
  actions,
  toolbar,
  children,
}: MasterWorkspaceProps) {
  return (
    <div className="compact-entry master-container">
      <div
        className="lm-workspace"
        data-entry={!!form}
      >
        {form && <div className="form-rows master-form">{form}</div>}
        <section
          className="lm-card lm-list"
          aria-label="Records list"
        >
          <div className="lm-list-heading">
            <h2>{listTitle}</h2>
            {actions}
          </div>
          {toolbar && <div className="lm-tools">{toolbar}</div>}
          {children}
        </section>
      </div>
    </div>
  )
}
