# Workspace

The tab strip and command palette share branch-aware navigation. Each page and loan reference has a single tab per branch. A customer result opens its associated loan, and Shift + Enter opens the customer profile in its own tab. Transactions use the same entries as the ledger.

- Use Ctrl or Command + K to search. Enter opens a record drawer. Shift + Enter opens its loan in a workspace tab.
- Double-click a tab to pin it. Middle-click closes an unpinned tab. Right-click for more actions. Keyboard users can use the tab actions menu, arrow keys, Shift + arrows to reorder, and Delete to close.
- Use Alt + J or K to cycle, Alt + I to pin, Alt + W to close, Alt + R to reopen, Alt + M for the switcher and Alt + F for focus mode.
- Change the device preference in Appearance → Layout. It stays separate from portable visual themes.

Tab references, their order and recent history are scoped to a branch in session storage. Loan form drafts and saved examples use branch-specific session storage. Notes, files and grid filters remain in memory. The URL determines which tab opens on refresh. React Activity pauses hidden pages except for grids which need their live grid instance to preserve filtering. Include an UnsavedChangesGuard for editable pages. Only the active branch is mounted.

Register lazy page components in content/pages.ts and labels in the shell navigation. The router and workspace use the same registry.
