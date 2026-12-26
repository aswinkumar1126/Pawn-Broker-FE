# Customer profile (Smart Customer 360)

Open a customer from the directory, the search panel (Shift + Enter), a loan or the daily checklist. Each customer has a workspace tab, so the address `/customers#customer:C-104` opens the same page again.

## Where to change things

| Folder     | Responsibility                                                              |
| ---------- | --------------------------------------------------------------------------- |
| types      | Data shapes and validation for the stored customer record                   |
| constants  | Tabs, quick actions and the sample rules                                    |
| content    | Sample history, balance, alerts, timeline, statement and their unit tests   |
| api        | Session storage, favourites and photographs                                 |
| hooks      | Customer store, the assembled profile and keyboard shortcuts                |
| components | Header, alerts, summary, one file for each tab and one file for each dialog |

## Sample rules

`constants/options.ts` holds the demo terms: 1.5% simple interest for each full month, the loan terms, the required documents and the number of days for the maturity and document alerts. They are examples, not business policy. Replace `content/samples.ts` with API data when the backend is ready.

The balance uses the principal left at the start of each month. Payments sent from the profile go to the approval desk. The demo does not post them to the balance, so the summary shows them separately.

## Storage

Edited details, notes, follow-ups and small photographs stay in this tab's session. Uploaded files stay in memory and clear on refresh. Only the last four characters of a document number are kept. Favourite customer IDs stay on the device.

## Keyboard

Keys 1 to 9 and 0 open the sections. `[` and `]` move to the previous and next customer.
