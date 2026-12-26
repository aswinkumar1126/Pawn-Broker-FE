# Approval desk

Open **Approval desk** from the sidebar. The demo starts with the current branch’s pending applications.

1. In New gold loan, choose **Submit for approval**. The maker is Arun Kumar. Repayment and redemption requests from Quick actions also enter this queue.
2. In Approval desk, choose the demo profile named on the request. Open the request, compare details and check the timeline. The maker cannot decide their own submission.
3. Approve to advance one level, send back to ask for corrections, or reject to close the request. Both return and rejection require a reason. For bulk approval, select eligible rows and check the next step for each request before confirming.
4. To correct a returned loan, choose the Maker profile and open New gold loan. Select the matching APP reference under Saved examples. Edit and resubmit. Returned payments and sample reviews have a correction form on the desk. Each resubmission starts at the first level and keeps prior versions.
5. Choose Regional head and open Approval rules to configure the number of reviewers, thresholds and reminder hours. Changes apply on submission. The default second and third checks start at ₹1,00,000 and ₹5,00,000 respectively. Each reviewer has 24 hours by default.

The app checks deadlines while open and on return to the tab. The notification panel and timeline show overdue reviews. Escalation does not allow another reviewer to skip the current level.

## Where to change things

| Folder     | Responsibility                                      |
| ---------- | --------------------------------------------------- |
| types      | Data shapes and validation for stored requests      |
| constants  | Example people, default limits and inbox filters    |
| content    | Routing, decisions, loan snapshots and unit tests   |
| api        | Branch-specific session storage                     |
| hooks      | Shared state, write operations and reminders        |
| components | Review, rules, confirmation, help and notifications |

This is a browser demonstration. Sample decisions do not post transactions, update the loan register, transfer funds or release jewellery. Task completion is independent of approval. Data and remarks use this tab's session storage. The profile switcher simulates separate people. Production use needs authenticated server-side roles, atomic decision checks, protected audit history, durable storage and a background reminder service.
