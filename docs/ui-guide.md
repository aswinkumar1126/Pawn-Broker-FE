# Pawn Broker Web

Vite, React 19 and strict TypeScript. The home route opens a sample branch dashboard. See [the workspace guide](src/components/app-shell/README.md) for routes, demo data and shortcuts. See [the page and theme guide](src/features/README.md) for the generator, folder conventions, colors and examples. Use Storybook to explore components without a backend.

Open **Component library** from Settings to try the [shared UI, form controls and business components](src/components/README.md) at `/components`.

## Run locally

Use Node 24 for a clean install with `npm ci`. A local Node 24 development dependency also supplies the runtime for npm scripts on this workstation. The outer npm process can still warn about engines under Node 22. Keep the lockfile under version control. No global Node change is required.

| Command                                   | Result                                                                                                                           |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                             | Start Vite                                                                                                                       |
| `npm run storybook`                       | Open http://localhost:6006 in your browser after startup. Try Examples → Weight, Examples → Register and Dashboard → Metric card |
| `npm run ui -- info`                      | Inspect shadcn configuration                                                                                                     |
| `npm run ui -- add dialog`                | Add editable component source when needed. Review changes before accepting overwrites                                            |
| `npm run typecheck` / `npm run lint`      | Check types and lint                                                                                                             |
| `npm run format` / `npm run format:check` | Write formatting or check without changing files                                                                                 |
| `npm test` / `npm run test:watch`         | Run Vitest once or watch tests                                                                                                   |
| `npm run test:e2e`                        | Build and run Playwright with installed Chrome against a local preview on port 4182                                              |
| `npm run build` / `npm run preview`       | Build to dist and serve it locally                                                                                               |
| `npm run build-storybook`                 | Build the isolated component library                                                                                             |

Copy `.env.example` to `.env.local` only for overrides. Vite exposes `VITE_*` values to browsers. Keep secrets out of them. The default API path is `/api`. Set the actual backend origin and path if the host does not proxy it. Configure SPA fallback to index.html for application routes when deploying.

## Learn by building a small feature

Start in `src/features/<feature>`. Keep forms, API calls and domain logic near the feature. Move reusable controls to `src/components/ui`. Import heavyweight tools inside a lazy route or on the button click that needs them. Packages that are installed but never imported do not add application JavaScript.

### Search a register

Use `src/app/router.tsx` for typed routes. The root mounts the nuqs adapter. In a routed component, a non-sensitive filter can survive reloads and browser navigation.

```tsx
import { useQueryState, parseAsInteger } from 'nuqs'
import { useQuery } from '@tanstack/react-query'
import { request } from '@/api/client'

function RegisterCount() {
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  // Illustrative endpoint only. Use the backend contract when available.
  const query = useQuery({
    queryKey: ['register', page],
    queryFn: ({ signal }) =>
      request<{ total: number }>({ url: '/register', params: { page }, signal }),
  })
  if (query.isPending) return <p>Loading…</p>
  if (query.isError) return <button onClick={() => query.refetch()}>Retry</button>
  return (
    <button onClick={() => setPage(page + 1)}>
      Next page ({query.data.total} records)
    </button>
  )
}
```

Include branch and tenant in cache keys once authentication exists. Clear scoped data at sign-out. Keep customer identifiers and search text out of URLs. For an isolated local filter use `useState` and `rows.filter(...)`. For one request use `fetch`, check `response.ok` and handle cancellation with `AbortController`.

### Try a form

[Weight example](src/components/ui/weight.stories.tsx) connects `register` and `handleSubmit` to a Zod schema using `zodResolver`. Enter 0.1 and 0.2 to see decimal addition. Try an invalid entry to see feedback. For one required field, use a native input with `required` and `new FormData(form)`. For fixed units, integers such as milligrams can work with agreed precision and safe bounds. Keep decimal input as text until conversion. Confirm actual rounding, rates and eligibility with the backend. The demo only adds weights.

### Use the visual examples

- [Metric card](src/components/ui/metric-card.tsx) uses a responsive Recharts line and NumberFlow. Its stories show how adding `dark` to a parent changes the semantic colors in [theme.css](src/theme.css). Try changing the value in Storybook. The Appearance page saves the current palette and mode locally.
- [Register](src/components/ui/register.stories.tsx) scopes AG Grid Community modules to a grid. Click column headers to sort. Enable only the modules needed when optimizing a real screen.
- [Button](src/components/ui/button.tsx) uses Base UI with Tailwind. `cn` combines optional classes with clsx and resolves competing Tailwind utilities with tailwind-merge. Use class-variance-authority for several consistent variants. A fixed class string is enough for a single style.
- The older `@tremor/react` package declares React 18. This project uses a local, editable metric card with Recharts for the same dashboard pattern. Tremor is not installed.

## Choosing a dependency

The following are usage patterns. Only the providers and examples linked above are active by default. Hardware, storage and external services require explicit feature integration.

### UI and interaction

| Package                         | When and how to use it                                                                                            | Smaller solution                                                                  |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Tailwind v4 + @tailwindcss/vite | Style with semantic classes such as `bg-card` and `text-primary`. The plugin compiles the CSS                     | CSS modules or plain CSS variables                                                |
| shadcn + @base-ui/react         | Generate editable accessible components using the Base Nova configuration adapted from the jewellery ERP for Vite | Native button, select or dialog for simple controls                               |
| lucide-react                    | Import individual icons such as `Search`. Give icon-only buttons an accessible name                               | Inline SVG or text                                                                |
| motion                          | Import `motion` from `motion/react` for enter, exit or layout transitions                                         | CSS transitions and `prefers-reduced-motion`. tw-animate-css adds utility classes |
| @number-flow/react              | Use `<NumberFlow value={count} />` for changing KPI counts                                                        | `Intl.NumberFormat` for static money or counts                                    |
| cmdk                            | Build a search palette with `Command.Dialog`, `Command.Input` and `Command.Item`                                  | Native dialog plus a filtered list for a few actions                              |
| react-resizable-panels          | Put `Panel` and `Separator` inside `Group` for adjustable loan entry and summary panes                            | CSS grid with `minmax(0, 2fr) 1fr`                                                |
| @dnd-kit/core                   | Wrap draggable and droppable controls in `DndContext`. Update state on drag end                                   | Move up/down buttons work for keyboard users too                                  |
| react-hotkeys-hook              | Bind `useHotkeys` to an action and check browser conflicts, focus and permissions                                 | A scoped `onKeyDown` handler                                                      |
| nuqs                            | Share filter state through typed query parameters                                                                 | Router search parameters alone if a route already validates the same field        |
| react-day-picker                | Use `DayPicker` with single or range selection and import `react-day-picker/style.css`                            | `<input type="date">`                                                             |
| date-fns                        | Use `format` and `addDays` for display or calendar math                                                           | `Intl.DateTimeFormat` for display                                                 |
| sonner                          | `toast.success('Draft saved')` after success. The root already mounts Toaster                                     | Inline `role="status"` for persistent feedback                                    |
| vaul                            | Compose `Drawer.Root`, portal, overlay, content and title for a mobile sheet                                      | Native dialog with CSS for a non-draggable sheet                                  |
| driver.js                       | Import `driver.js/dist/driver.css` and call `driver({ steps }).drive()` after targets mount                       | Inline hints and a help section                                                   |

### Tables, charts and workflows

| Package                           | When and how to use it                                                                                                          | Smaller solution                                                       |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| recharts + react-is               | Compose standard bar, line and area charts with React components. react-is matches React for component recognition              | A CSS progress bar or SVG sparkline                                    |
| echarts                           | For large interactive series, initialize on a sized ref, call `setOption`, resize on container changes and `dispose` on unmount | Keep ordinary trends in Recharts. Avoid loading both on a simple page  |
| @xyflow/react (React Flow)        | Import `@xyflow/react/dist/style.css` and render `ReactFlow` with nodes and edges inside a sized container                      | An ordered list for a linear approval process                          |
| ag-grid-react + ag-grid-community | Operational tables with filtering, resizing and sorting. See Register                                                           | Native table for a receipt                                             |
| @tanstack/react-table             | Use v9 `useTable` for a custom table where you own the markup                                                                   | Map rows into a table. Avoid combining with AG Grid for the same table |
| @tanstack/react-virtual           | `useVirtualizer` renders visible rows for very long custom lists                                                                | Pagination for small pages. AG Grid already virtualizes                |

### Data and business logic

| Package                                   | When and how to use it                                                                                                                 | Smaller solution                                                                  |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| @tanstack/react-router                    | Add typed routes under the root in `src/app/router.tsx` and use `Link`                                                                 | Anchor links for static pages                                                     |
| @tanstack/react-query                     | Cache server data with `useQuery`. Use `useMutation` and invalidate affected queries after saves. Automatic mutation retry is disabled | `fetch` for isolated calls                                                        |
| axios                                     | Use the shared client for consistent timeout and API base URL                                                                          | Browser fetch                                                                     |
| orval                                     | Set `OPENAPI_INPUT` to a trusted schema in .env.local and run `npm run api:generate`. Review generated hooks in src/api/generated      | Handwrite a typed request for a small API                                         |
| zustand                                   | Use `create` for genuinely shared UI state like a collapsed sidebar                                                                    | Local state or context. Keep remote records in Query                              |
| react-hook-form, zod, @hookform/resolvers | Connect fields to reusable schemas with `zodResolver`                                                                                  | HTML constraints and FormData                                                     |
| decimal.js                                | `new Decimal('0.1').plus('0.2').toString()` yields `'0.3'`                                                                             | Fixed-scale integers when the unit is known                                       |
| dexie                                     | Define versioned IndexedDB tables only after agreeing on offline data and retention                                                    | In-memory state for temporary data. No offline customer or KYC storage is enabled |
| i18next + react-i18next                   | Extend `src/app/i18n.ts` resources and call `t(key)` via `useTranslation`                                                              | A small constant dictionary for a single locale                                   |

### Documents, camera and printing

| Package                          | Use                                                                                                                 | Smaller solution                                                             |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| react-to-print                   | Pass a receipt ref to `useReactToPrint({ contentRef })`                                                             | `window.print()` with print CSS                                              |
| qz-tray                          | Connect to an installed local QZ Tray service on demand, select a printer and use authorized signing on the backend | Browser print dialog for normal receipts                                     |
| @zxing/browser + @zxing/library  | `BrowserMultiFormatReader` decodes camera input. Stop scanning on close                                             | Keyboard-style USB scanner and a focused input                               |
| react-webcam                     | Use a ref and `getScreenshot()` after camera consent on HTTPS or localhost                                          | File input with `accept="image/*"` and `capture="environment"`               |
| react-dropzone + react-easy-crop | Select files with `useDropzone`, collect crop coordinates and export with canvas                                    | File input and preview. Validate uploads again on the server                 |
| pdf-lib                          | `PDFDocument.create()`, add pages, draw text and save bytes for custom tickets                                      | Print HTML to PDF                                                            |
| write-excel-file                 | Import from `write-excel-file/browser` for XLSX export. Chosen after ExcelJS dependency audit findings              | Escaped CSV for plain rows. Protect spreadsheet cells from formula injection |
| qrcode + jsbarcode               | Draw QR codes to canvas and packet barcodes to SVG using opaque references                                          | Print a human-readable reference if scanning is unnecessary                  |

### Quality tools

| Tool                              | How it works here                                                                                                                                                                          | Alternative                                                     |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| @sentry/react                     | Production-only dynamic import when `VITE_SENTRY_DSN` is set. Breadcrumbs disabled, request and user fields removed. Review error messages and metadata for sensitive data before enabling | Local error boundaries and manual reports                       |
| Storybook + @storybook/react-vite | Add `*.stories.tsx` beside a component to preview variants                                                                                                                                 | Temporary isolated dev page                                     |
| Vitest                            | Put unit tests in `src/**/*.test.ts` or `.test.tsx`                                                                                                                                        | Node's built-in test runner for pure functions                  |
| MSW                               | [Client test](src/api/client.test.ts) intercepts HTTP in Node without a backend                                                                                                            | Inject a fake function when the transport is irrelevant         |
| Playwright                        | Add browser flows to `e2e`. Cover navigation, themes and responsive layouts                                                                                                                | Manual smoke checklist                                          |
| ESLint + Prettier                 | ESLint checks code and React patterns. Prettier standardizes formatting                                                                                                                    | TypeScript catches type errors only. Manual review covers style |
| Husky + lint-staged               | `npm run prepare` installs repository hooks. Pre-commit lints staged JS/TS and formats staged source and documentation                                                                     | Run checks manually or in CI                                    |

The TypeDoc minimatch override is scoped to Orval's toolchain. Recheck it on updates with `npm audit` and a generated-client typecheck. No production backend, real transaction logic, printer certificate, camera permissions, customer data or Sentry account is included.
