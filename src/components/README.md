# Component guide

Open **Component library** from Settings or visit `/components`. The active palette, typography and light or dark mode apply immediately. Ctrl+K or ⌘K searches the workspace. Add Shift to search component sections. Run `npm run storybook` to view individual stories.

## Where to start

| Need                | Use                                                                                                                                                | Example                                                                                                                                   |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Basic UI            | [Button](ui/button.tsx), [Card](ui/card.tsx), [Badge](ui/badge.tsx), [Input](ui/input.tsx), [Switch and Checkbox](ui/choice.tsx)                   | [Control examples](../features/settings/pages/component-library/components/ControlExamples.tsx)                                           |
| Form controls       | [Fields](form/fields.tsx) wraps native inputs, dates, ranges, phone, amounts, weights, percentages, dropdowns and notes                            | [Loan entry](../features/loans/pages/new-gold-loan/components/EntryExample.tsx)                                                           |
| Search by label     | [SearchableSelect](form/searchable-select.tsx) accepts typed objects with id and label. Use it for a branch or employee list.                      | [Branch example](form/fields.stories.tsx)                                                                                                 |
| Customer and status | [CustomerSearch and CustomerCard](business/customer.tsx), [loan and KYC badges](business/finance.tsx)                                              | Select a sample customer in Loan form                                                                                                     |
| Summary             | [CurrencyDisplay, WeightDisplay and FinancialSummary](business/finance.tsx)                                                                        | Change the deduction to update the summary                                                                                                |
| Reports             | [DataGrid](ui/data-grid.tsx), [FilterToolbar](ui/filter-toolbar.tsx), [ReceiptPreview](business/receipt-preview.tsx)                               | [Register](../features/settings/pages/component-library/components/Register.tsx) lazy-loads the grid. Click a loan ID to open its preview |
| Feedback            | [DataState and Skeleton](ui/data-state.tsx), [Modal and ConfirmDialog](ui/overlay.tsx), [AuditTimeline](ui/audit-timeline.tsx)                     | Try loading, error and retry, or reset the form                                                                                           |
| Navigation          | [PageHeader](ui/page-header.tsx), [TabGroup](ui/tabs.tsx), [CommandPalette](ui/command-palette.tsx), [UnsavedChangesGuard](ui/unsaved-changes.tsx) | Change the loan amount and try returning to Appearance                                                                                    |
| Local attachments   | [DocumentUploader](form/document-uploader.tsx)                                                                                                     | Select a test file in Controls & feedback. The component passes the file to the caller. It performs no network request.                   |

## Reusing a form control

```tsx
import { useForm } from 'react-hook-form'
import { WeightInput } from '@/components/form/fields'

export function Example() {
  const {
    register,
    formState: { errors },
  } = useForm({
    defaultValues: { gross: '' },
  })

  return (
    <WeightInput
      label="Gross weight"
      hint="Enter grams"
      error={errors.gross?.message}
      {...register('gross', { required: 'Enter a weight.' })}
    />
  )
}
```

Keep editable decimals as strings. See [useSampleForm](../features/loans/pages/new-gold-loan/hooks/use-sample-form.ts) for Zod validation. The gallery illustrates INR, two amount decimals and three weight decimals. The interest field is displayed only. Real rounding, qualification, rates, approval and settlement rules belong to the business contract.

## Before connecting live data

- Feed options into selectors from the current branch. The customer demo filters a local list by name. Add server search and authorization when the API exists.
- Keep authentication, access checks, signed uploads and transaction submission outside shared visual components. Use backend permissions for protected actions.
- Use a reviewed receipt template for real printing. The current preview contains sample data. The CSV example exports synthetic rows. Review allowed columns and escape spreadsheet formulas before exporting user-controlled text.
- Use `keepMounted` on tabs containing edits that must survive tab switching. The guard protects route changes and unload. It does not save drafts.
- Put page-specific state and content in the feature's own folders. Shared components must not import a feature's fixtures.

## Record grids and reports

Use [DataGrid](ui/data-grid.tsx) for sortable records with column filters, drag resizing, pagination and CSV export. [LoanList](business/loan-list.tsx) supplies the recent, register and customer column sets.

Use [DataTable](ui/data-table.tsx) for grouped reports. Supply columns with a shared group name or nested children, and mark numeric columns for tabular alignment. Use rowKind for section, subsection, data, subtotal, total and grand rows. Supply footerRows for sticky totals and maxHeight for scrolling. The table renders the values you pass in. Calculate business totals in the feature.

[LoanReport](../features/loans/pages/register/components/LoanReport.tsx) uses all filtered loan rows across pages. Switching views keeps the grid mounted to preserve filters and sorting. The export dialog includes headings, summary and grouped totals in CSV when visible in the preview.

## Exporting records

[ExportButton](../features/report-export/components/ExportButton.tsx) takes a source callback. It captures all filtered rows in their sorted order when the dialog opens. Define the fields explicitly in each feature to keep private record data out of exports. Numbers stay numeric in Excel. PDF and Excel writers load on demand.

[Loan report lines](../features/loans/pages/register/content/lines.ts) supply the same status groups and totals to the report screen and export. The shared [page layout](../features/report-export/content/layout.ts) sets the content, breaks and row order for preview, PDF, print, Excel and CSV. PDF uses standard fonts and renders unsupported text with a browser font fallback. Print uses the preview pages at A4 size. Printer settings can affect margins and color. Excel keeps numeric cells and CSS styling is translated into workbook formatting. CSV preserves report content as plain text, including visible headers and totals. Avoid summing detail rows and subtotals together.

Each export requires a nonblank title. Remember these choices saves columns and layout settings by report on the device. Titles and filter values stay out of these preferences.

## Status badges

Use [StatusBadge](ui/status-badge.tsx) with a visible label and a mode of verified, success, pending, warning, error, info or neutral. Pass an optional Lucide icon or set shimmer to false to disable the brief verification highlight. Motion is disabled for reduced-motion users and print.

The [mobile badge](business/mobile-status.tsx) reads the separate mobileStatus field and falls back to Unverified. KYC, a phone number or a loan status alone cannot establish phone verification. Demo fixtures illustrate these states.

## Loan fields and combo defaults

Open **Loan tools** for branch lookup, employee selection, field limits and a printable sample. **Loan form** demonstrates customer search, purity, payment mode, grams, interest and currency. The summary and receipt spell out rupees and paise using Indian number groups. Pass decimal strings to preserve paise.

- [Loan controls](business/loan-controls.tsx) take options from the feature. LoanNumberInput accepts GL references. The example uses a datalist of the selected branch's loans.
- [SearchableSelect](form/searchable-select.tsx) matches label, ID and optional detail. Supply onAddNew to enable the sticky action. The defaults are addNew=true and clearable=false. Set multiple and pass an array to show checkboxes and removable chips. Select all includes every supplied option, even with an active search.
- [DateField](form/date-field.tsx) accepts ISO value, min and max. Use onValueChange for an ISO date or an empty string during invalid edits. Users can type eight digits, edit dd-mm-yyyy inline or open the calendar. Pass controlled start and end fields to DateRangePicker.
- [Fields](form/fields.tsx) use native disabled, minLength, maxLength and rows. Inputs start enabled. Disabled styles use theme tokens. Textarea defaults to three rows. NumberField checks min, max and precision without rounding. Its maxLength includes the decimal point. Keep validation in the form schema too when using noValidate.

```tsx
<EmployeeSelector
  multiple
  clearable
  label="Employees"
  options={employees}
  value={selected}
  onChange={setSelected}
  onAddNew={() => setAdding(true)}
/>
```

## Overlays

Open **Component library → Overlays** to try the [loan examples](../features/settings/pages/component-library/components/OverlayExamples.tsx).

- [FloatingPanel](ui/floating-panel.tsx) keeps the page interactive. Drag its title or focus the grip and use arrow keys. Minimize keeps children mounted. Keep drafts in parent state to preserve them on close.
- [Drawer](ui/overlay.tsx) shares Modal's focus handling and backdrop. Pass open, onOpenChange, title and children for a right-side review.
- [HoverCard and Popover](ui/popover.tsx) take a button element as trigger, a title and children. HoverCard also opens on pointer hover. Both support tap, keyboard activation, alignment and controlled visibility.
- [Menu](ui/menu.tsx) accepts a button trigger and items with unique labels, optional icons, disabled states and onSelect callbacks. Use a popover for forms.
