# Smart forms

Open **Gold loans → New gold loan** or the loan form in the component library. These are separate demo workspaces. Use fictional information only.

## Enter and review a loan

- Press Enter or Shift + Enter to move through inputs. Text areas keep their normal newline behavior. Ctrl + S or Command + S saves a valid entry in this tab.
- Open Fields to move controls within a section. Use the section heading to collapse or expand it.
- Add jewellery to include additional weights. Deductions must leave a positive net weight on every item. Bank transfer and UPI require a payment reference.
- Open Changes to compare against the last saved values. Save and continue keeps the entry open. Save and new starts a blank one. Use Saved examples to reopen a record.
- Read only and Approval disable data entry. A demo manager can approve or return a sample. These decisions only update this session. They have no effect on the loan register.
- Reloading the same browser tab restores the latest draft. Discarding edits clears the draft. The branch and form identify each separate session. Drafts, sample customers and saved entries are stored in browser session storage as plain JSON.

## Add a form

Declare fields with labels, sections, visibility functions and editable roles. Pass the field definitions, registered controls and current data to FormSection. The page owns its Zod validation and React Hook Form field arrays. Keep visibility and validation based on the same predicate. Use the draft hook with a stable page and branch key and register its discard handler. Register an UnsavedChangesGuard. Use the new gold loan feature as a working example.

## Workspace tools

The toolbar alongside the breadcrumb has a floating calculator, recent records, split view and session lock. Split uses workspace tabs and stacks the two panes on small screens. Select the second tab to swap sides. The calculator uses a monthly simple rate and rounds the displayed interest and total to two decimals.

The optional six-digit PIN is a local privacy screen for a single browser tab. It does not authenticate users or encrypt drafts. Use a temporary PIN. Closing the tab ends the demo session. A production deployment needs authenticated sessions, server-side permissions, protected draft storage and approval APIs.
