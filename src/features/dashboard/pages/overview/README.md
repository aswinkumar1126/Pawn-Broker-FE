# Dashboard builder

Open **Appearance → Dashboard** to enable the builder or turn individual tools on and off. Disabling the builder shows the standard overview and preserves personal dashboards.

1. Use **New dashboard** to start from Overview, Performance or Operations. Use **Duplicate dashboard** to experiment with a copy.
2. Open **Customize** to choose widgets, edit KPI labels and set monthly targets for the current branch. **Done** saves these changes.
3. Select **Arrange** to move widgets by their headings or arrows. Use the bottom corner or size controls to resize. Changes save immediately. On narrow screens widgets stack and retain their desktop widths.
4. Select a period and enable **Compare previous** to compare adjacent periods of equal length. Select a point on the cash flow chart to inspect one month. Open a branch to export its figures.
5. Use **Fullscreen** to focus on the dashboard. Escape leaves arrangement mode first, then fullscreen.

## Data and storage

- Portfolio totals include active and overdue loans. Loan status, tasks and approvals reflect current branch records regardless of period.
- Cash flow, comparisons and target progress use sample history ending in December 2026. The selected period multiplies each monthly target by 3, 6 or 12. Replace the sample history in `content/series.ts` when connecting a reporting API.
- Layouts are local to the current operator and browser profile. Each layout holds separate targets by branch. The layout library is independent of exported appearance themes. Storage and legacy widget migration live in `api/layouts.ts`.
