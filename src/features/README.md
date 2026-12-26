# Page and theme conventions

Create shared pages in pawn-broker-web. Either development server copies them to the sibling pawn-broker-desktop project. Keep platform-specific integrations in the designated platform files.

## 1. Generate a page

Run `npm run page -- loans new-gold-loan` to create the following example when starting the loan module. Existing directories are protected. Empty folders have a .gitkeep file so a fresh checkout has the same structure. Remove a placeholder when it gains a real file.

```text
src/features/loans/pages/new-gold-loan/
  NewGoldLoanPage.tsx
  api/
  components/
  constants/
  content/
  hooks/
  types/
```

- The page entry composes the screen. Register it with `lazyRouteComponent` in [router.tsx](../app/router.tsx) when it is ready.
- `api` holds the page's HTTP functions. Reuse [the Axios client](../api/client.ts). Leave this folder empty until an endpoint exists.
- `components` holds page-specific controls. Put controls shared across features in `src/components/ui`.
- `constants` holds stable options, field definitions and configuration.
- `content` holds page details, labels, help text, translation keys and clearly marked examples. Keep live customer records out of source files.
- `hooks` connects UI state, actions and queries.
- `types` defines the contracts used by the page.

Run `npm run lint` to verify the six folders in each feature's pages directory. Use [Appearance](settings/pages/appearance/AppearancePage.tsx) as a working example.

## 2. Understand the theme

[Presets](../theme/presets.ts) pair five brand colors. Add another object to that list with a unique name and six-digit hex codes. Its swatches appear automatically. Light, Dark and System are independent of the palette. System follows device changes while the page remains open.

[useTheme](../theme/use-theme.ts) applies the dark class and color tokens at the document root. [preferences.ts](../theme/preferences.ts) validates the saved selection. Each change replaces the current combination for this browser origin. Reset defaults selects the company palette and Light. Stored preferences are shared by anyone using the same browser profile at that origin. They contain only colors and mode.

[colors.ts](../theme/colors.ts) derives contrasting text and adjusts the active navigation color if necessary. An exact custom shade may be adjusted for readability. Check charts visually when choosing similar colors.

## 3. Use semantic styles

[theme.css](../theme.css) maps CSS variables to Tailwind. Use `bg-background` for the workspace, `bg-card` for surfaces, `text-foreground` for headings and `text-muted-foreground` for supporting copy. The shared button has primary, secondary and outline variants. Inter and Manrope are served locally.

```tsx
import { Button } from '@/components/ui/button'

export function ReviewAction() {
  return (
    <section className="rounded-lg border border-border bg-card p-5">
      <h2 className="text-foreground">Loan summary</h2>
      <Button variant="primary">Review loan</Button>
    </section>
  )
}
```

Use the [theme store](../theme/use-theme.ts) for behavior such as switching a chart renderer. Ordinary components only need semantic CSS classes. Avoid literal palette values inside features.

## 4. Keep code readable

Run `npm run format` before committing and `npm run format:check` in CI. Prettier targets 90 columns with one JSX attribute per line. Split long strings manually. Use named handlers for multi-step changes. Keep layout, test data and state changes in their respective files.

Run `npm test` and `npm run test:e2e` for theme logic and Chrome coverage. The preview contains inert sample data and does not create loans.
