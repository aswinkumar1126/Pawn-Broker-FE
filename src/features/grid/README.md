# Advanced grid

Open **Loan register**, **Customers** or **Ledger** to try the grid. The dashboard uses the smaller DataGrid.

## Build a loan review view

1. In **Calculate**, divide Amount by Net weight and name the result Amount per gm.
2. In **Columns**, pin the result to the left. Drag headings or use the move buttons to change their order.
3. In **Filters**, combine an amount threshold with an OR group for the statuses you want. In **Format**, highlight rows or individual cells matching a rule.
4. Choose **Save view**. The browser stores your view, including filter values, column layout and calculations. Avoid sensitive search terms in saved views on shared devices.
5. Expand a row to inspect jewellery. Use **Range** to drag over values, or extend a selection with Shift and the arrow keys. Copy with Ctrl+C or Command+C.
6. Select rows with the checkboxes to compare totals, flag records or mark them reviewed. Press F2 or double-click Review or Review note to edit. Enter confirms and Escape cancels. Review changes live only in the mounted grid. Closing the tab or reloading discards them.

**Export grid** uses the displayed columns and filtered rows. **Export selected** uses checked rows. The page-level **Export** starts with the standard report. Use **Export scope** to switch to filtered rows with visible columns, the current page, checked rows or selected cells. **Export range** opens the selected cells directly.

Choose a summary for each numeric column. For example, use Sum for Amount and Average for Amount per gm. Average is the arithmetic mean of the displayed records. Group subtotals remain sums. Grid highlights carry through to PDF, print and Excel when Theme colors and Grid highlights are enabled. CSV stores text without styling.

Privacy mode applies the configured masks to data and totals. It also suppresses filter text, review notes and rule colors. Report titles are user-entered text, so avoid including sensitive information. Check the preview before printing or downloading.

## Add another grid

Use AdvancedGrid from `components/AdvancedGrid.tsx` with a unique preference scope and a stable keyOf function. See the ledger page for a working example. Supply a field path for each data column and use numericColumn for numeric fields. The rule engine reads the underlying row data, independently of the rendered cell.

Use allowColumn to omit restricted fields. Apply equivalent checks to detail renderers and separate reports. These controls only affect presentation. Enforce authorization on the server before sending data to the browser. The current review actions have no write API.
