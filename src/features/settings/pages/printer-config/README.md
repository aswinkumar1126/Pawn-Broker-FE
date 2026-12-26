# Printer config

Open **Settings → Printer config** at `/printers`. Choose a loan receipt or packet label. Switching the sample loan changes the field values displayed on the page. Insert a Field for live values or Text for a fixed caption. Text fits a single line and shrinks to fit its box. A logo uses the shared company logo or the built-in mark.

## Editing

- Select an element on the canvas or in Layers. Drag to move and drag the corner to resize. Arrow keys move by 1 mm. Hold Alt for 0.1 mm increments. The optional grid marks 5 mm intervals.
- Use the inspector for coordinates, font, alignment, color, visibility, locking, layer order and duplication. Paper sizes use millimetres. Select **Scale artwork with paper** before changing the size to scale the design too. At 100%, the canvas uses 96 CSS pixels per inch. **Fit page** adapts the zoom to the available space. Use the numeric inputs for custom dimensions.
- With the canvas focused, Ctrl or Cmd plus Z undoes changes. Add Shift to redo. Ctrl or Cmd plus D duplicates the selection. Delete removes it.
- **Templates → Save a copy** saves a named layout. Loading a copy preserves the current printer. **Save settings** makes the editor's current layout and printer active for the selected document type. Reset layout restores the starter and can be undone.
- Settings and copies are local to the browser, demo operator, branch and document type. The storage boundary is [profiles.ts](api/profiles.ts). Bound loan values are resolved when rendering. Fixed text is stored as typed, so keep customer data out of captions.

## Printing

Open a loan's details and choose **Print receipt or label**. Choose the document type and inspect the preview. Print uses the selected paper dimensions. Set the driver to the matching stock, actual size and no margins. Copies for Print are set in the print window. PDF exports use a 300 dpi image on an exactly sized page. Preview, PDF and direct print share the same drawing code. Check barcode and QR readability on the target stock before operational use.

For direct printing, choose **Printer settings → Find printers**, select a device and copy count, apply the design, then save. Preview shows a separate Send button naming the selected device and count. The desktop side prints through Windows, so QZ Tray and a signing service are not needed. If the device is missing the job stops. **Print** remains available and follows the choice in the app's **Printing** menu. A success message means Windows accepted the job.

## Live numeric edits

Type a position, dimension, font size or gap to see the change immediately. The number input arrows adjust by 0.1. Enter finishes the edit, Escape restores its original value, and Undo reverses the whole edit. The paper and element bounds limit the applied values.

For linked elements, editing Y changes the gap after the nearest visible anchor. When the whole chain is hidden, choose Fixed Y to position the element independently.

## Canvas and spacing

- **Full screen** expands the editor to the viewport and requests browser fullscreen when available. Exit with Escape or **Exit full screen**.
- Drag a field from **Fields** onto the paper or click to insert it. The **Layers** list includes hidden and locked elements.
- Shift-click, Ctrl/Cmd-click or drag a selection rectangle on empty paper to select several elements. Move them together or use the inspector to align, duplicate, hide or delete them. Ctrl/Cmd+A selects visible unlocked elements.
- Rulers show millimetres at the current zoom. Guides snap edges and centres to adjacent elements and page boundaries. Hold Alt during a drag for fine positioning.
- In **Vertical position**, choose **After** and an element, then set **Gap (mm)**. The element follows the nearest visible predecessor. If the entire chain is hidden it moves to the first element's Y. Use the same anchor and gap for a row's caption and value. **Fixed Y** detaches the link. The editor blocks saving or previewing layouts that extend below the paper.

## Relative rows and jewellery details

Open **Templates** and choose **Use jewellery receipt** for an 80 x 140 mm design. Switch **Sample loan** between GL-2048 and GL-2047 in T. Nagar to compare one and three rows. The table uses the Weight section rule. Amount-only receipts skip the table.

- For a top-to-top offset, choose **Vertical position** and **Row of** the preceding field. With Company at Y 5, set Cost ID to **Row of Company** with offset 2. Set Printed on to **Row of Cost ID** with offset 0. Both print at Y 7 mm. Offsets measure the tops of the boxes, so allow enough room for the text.
- For a repeating block, drag **Dynamic table** onto the paper. Choose the row height and whether to show totals. The header and totals each use one row. Set the next element to **After Jewellery table** and enter its bottom-edge gap. Link subsequent rows to that element. Fixed elements stay put.
- The optional loan field `jewellery` contains `item`, `quantity`, `purity` and `weight` per line. Weight is the combined net weight of the line in grams. Missing arrays use the single loan item. An empty array collapses the table. Preview larger loans before printing as the physical paper height remains fixed.

## Dynamic tables

Use **Insert** to add a **Dynamic table**, then choose **Edit columns**. Existing jewellery tables open with their original four columns. Select **Payments** for a second sample, or use **Custom source** to bind a named array. Switching sources replaces the draft. Cancel discards changes and Apply columns commits them as one undo step.

- Enter a field key exactly as supplied by the row and a separate printed heading. Drag a column or use the up and down buttons to move it. A table has 1 to 32 columns.
- Widths are proportional. For example, 2, 1 and 1 split an 80 mm table into 40, 20 and 20 mm. Set column alignment, optional decimal places and whether to sum the original numeric values. The inspector controls whether to print the totals row.
- **Column visibility** evaluates the same record and print inputs as element rules. Hidden columns release their width. The table collapses when no rows or columns remain. Use Layers to edit it again. Link following elements to the bottom edge of the table.
- The API adapter accepts a loan property such as `printTables: { Fees: [{ description: 'Handling', amount: 25 }] }`. Choose Fees and bind description and amount. Rows accept flat text, number, boolean or null values. Jewellery is reserved for the existing jewellery list. Only configuration is saved in the template.

## Multi-page printing

Choose **Use jewellery receipt** and select GL-2045 in T. Nagar to try 32 detail rows on three 80 x 140 mm sheets. Use **Editor page** to inspect a sheet and **Preview** to scroll through the complete document.

- Rows stay intact. Each continuation starts with the visible column headings, normally 4 mm from the top. The logo and content above the table appear once.
- The last sheet includes at least one detail row, the optional grand total for the entire data source, and the linked elements below. Use **After** the table for the first following element. Link later fields to it to preserve their relative spacing. Fixed content below the table keeps its fixed Y on the last sheet.
- If the heading, one row, totals and linked content cannot share an empty sheet, reduce row height or spacing, or select taller paper. A table does not split an individual row or resize the paper.
- PDF, Print and direct printing use the same ordered sheets. Preview uses the active record, so changing inputs or visibility can change the number of sheets.

## Conditional receipts

The loan receipt starter has **Both**, **Weight** and **Amount** modes. The editor starts with Both. Print preview opens with the editor selection, or Both when opened from a loan. Choose the mode for each job. This choice is independent of saved rules.

1. Select an element, or Shift-click several ungrouped elements and choose **Create group**. Find existing groups and hidden items in **Layers**.
2. Open **Visibility rules** and choose **Conditional**. Choose **Show when** or **Hide when** and combine up to 12 conditions. **All** requires every condition to match. **Any** requires at least one. The action applies to that combined result. Use plain numbers for amounts and weights. Select **Always** to clear a rule.
3. Choose **Collapse space** for relative Y to skip hidden anchors or **Keep space** to reserve their height. Fixed Y elements remain in place. Group and individual rules must both pass. Manual hiding takes priority.
4. Choose **Apply rules**, test different loan records and modes, then **Save settings**. Named copies preserve the groups and conditions.

### Custom conditions

Receipt type is one optional field. For example, show a verification warning when **KYC status** equals **Pending**, or hide a single-item caption when **Jewellery rows** is greater than 1. **Total pieces** sums the quantities across those rows.

Choose **Custom input** to define your own variable. For example, name it **Copy type**, select **Equals** and enter **Internal**. Apply the rule and enter a value under **Print inputs** in the inspector or print preview. Reuse the exact same name across groups and elements to share a single input. Text comparisons ignore case and surrounding spaces. Ordering comparisons expect plain decimals. Use **Is empty** or **Is present** to handle missing inputs explicitly.

The optional loan property `printValues` supplies string defaults keyed by input name. Temporary overrides reset on record or document changes. Only the rule configuration, including comparison values, is saved with the template. Editable inputs control presentation and must never authorize access to sensitive data.

On compatible older starter layouts, **Link receipt sections** adds the rules and relative links as one undoable edit. Custom layouts can use the same controls manually. The Weight section contains purity and weight, and Amount includes the caption, value and background. Their relative links shift the QR code and signature without changing the physical sheet size.
