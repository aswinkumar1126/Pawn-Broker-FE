# Workspace layout

The root [router](../../app/router.tsx) renders the shared sidebar, header, breadcrumb trail and route outlet. Pages supply their own main content. Add a typed path to [navigation.ts](navigation.ts), register a lazy route, and put the path in a section. The sidebar and command search share this list. Grouped sections give the second navigation level. Use the existing page generator for new screens.

| Route                                               | Demo                                                                    |
| --------------------------------------------------- | ----------------------------------------------------------------------- |
| `/`                                                 | Branch overview, cash flow, status mix and recent loans                 |
| `/customers`                                        | Customer directory and record details                                   |
| `/loans`                                            | Register with customer, reference, item and packet filters              |
| `/loans/active`, `/loans/pending`, `/loans/overdue` | Status-specific views                                                   |
| `/loans/new`                                        | Review a sample loan. Switching branches asks before resetting the form |
| `/appearance`                                       | Full appearance editor and preview                                      |
| `/components`                                       | Isolated examples, independent of the branch                            |

## Shortcuts

| Keys                      | Action                                                                    |
| ------------------------- | ------------------------------------------------------------------------- |
| Ctrl+K or ⌘K              | Find a page, customer, phone ending, loan or packet in the current branch |
| Ctrl+Shift+K or ⌘+Shift+K | Find a section in the Component Library                                   |
| Alt+B                     | Collapse the sidebar or open mobile navigation                            |
| Alt+C                     | Customers                                                                 |
| Alt+L                     | Loan register                                                             |
| Alt+N                     | New gold loan                                                             |
| Alt+T                     | Theme settings                                                            |
| ?                         | Show keyboard shortcuts                                                   |
| Escape                    | Dismiss a menu or dialog                                                  |

Use the header controls when a shortcut is reserved by the browser or operating system. Alt shortcuts are skipped while editing fields.

## Demo boundaries

[Branch records](../../app/demo.ts) and [cash flow](../../features/dashboard/pages/overview/content/series.ts) are illustrative. The current portfolio card sums active and overdue demo amounts. The monthly chart is an independent sample series. Each fixture has one loan per customer. The profile and notifications are local examples.

[Workspace state](../../app/workspace.ts) persists only the selected branch name and compact sidebar preference. Read flags last for the session in memory. Theme preferences use the existing appearance store. No customer data is stored by the shell.

Before connecting a backend, replace these fixtures with authorized branch queries, clear or scope cached records on branch changes, and connect the profile, notifications and permissions to the authenticated session. Do not use client-side navigation visibility as an authorization check.

## Workspace features

The Loans workspace links to the task inbox at `/tasks`. Complete or reopen a review independently of loan status. Accounts opens the ledger at `/ledger`. Admin opens the appearance editor. Use the header plus button to start a loan or review a repayment or redemption request. Requests do not change balances or release collateral.

Dashboard widget order, visibility and page bookmarks persist locally. Saved register views store the search, filters, sort and report mode in session storage by branch and route. Use sample data only. Requests, task changes, notes and attachments live in memory until refresh. The timeline is an illustrative activity log, not a durable audit record.
