# Organization and lending masters

With write access, the entry form opens beside the records list and stacks above it on small screens. Use the pencil to edit a row directly, or select its name for details and history. Searching the list keeps the current draft. Switching records asks before discarding unsaved edits.

Save returns to the full list. Save and new clears the form for another entry. Save and continue keeps the saved record open for editing.

## Building another master

Create shared masters in pawn-broker-web. The desktop app receives the form, list and tests through the one-way sync.

For a catalog endpoint, use `MasterPage` with its field and column definitions. For a custom form and list, import `MasterWorkspace` from `@/components/form/MasterWorkspace`. It accepts a form, list title, actions, toolbar and grid. A plain form receives the compact panel and horizontal field layout. Omit the form for a full-width list.

```tsx
<MasterWorkspace
  listTitle="Category list"
  form={canEdit && <CategoryForm />}
  actions={<Button onClick={startNew}>Add category</Button>}
  toolbar={<CategoryFilters />}
>
  <CategoryGrid />
</MasterWorkspace>
```

Use shared controls from `@/components/form/fields`. The workspace stacks panels below 840px of available width. For a table with a fixed casing requirement, wrap it in an element with `data-header-case="original"`, `"uppercase"` or `"lowercase"`. Otherwise it follows Appearance > Tables.

## Portal access

The login page appears before the workspace loads, including on direct links. Enter an existing backend account. The backend uses HTTP Basic and exposes no login or current-user endpoint. To verify access, the frontend requests a single record from a protected list and discards the result. A 403 tries the next resource. A 401, connection failure, malformed response or denial on every resource leaves the portal locked.

An account needs at least one of SETUP, CATALOG_READ, CUSTOMER_READ or PAWN_READ for portal entry. Each subsequent API action is authorized by the backend. Organization pages require SETUP. Lending pages require CATALOG_READ for access and CATALOG_WRITE for changes. A denied write disables further edits in that group until the next sign-in. The user menu displays the signed-in username.

Credentials stay in memory. Reloading, signing out or a 401 response returns to the login screen. Sign out from the user menu or master toolbar. Browser preferences and existing demo data remain on this device. Demo modules, including the branch selector, still use local sample records and do not implement backend role enforcement.

## Connection

In development, use the existing Vite /api base and set PAWN_API_ORIGIN in the frontend .env.local to the confirmed backend origin without a trailing /api. Restart Vite when changing the environment. For example, if the backend listens on local port 8080, use this configuration.

```dotenv
VITE_API_BASE_URL=/api
PAWN_API_ORIGIN=http://localhost:8080
```

For production, serve /api through a same-origin HTTPS proxy to the trusted API. Preserve Authorization and X-Has-More. The development proxy suppresses the browser's HTTP Basic challenge so the in-app form can handle 401 responses. Vite preview does not provide a production proxy. Never put passwords in client environment variables.

## Organization

Open **Organization → Company master**. Enter a unique code and the company name. Codes use up to 40 characters, start with a letter or number and allow hyphens and underscores. A company's detail drawer shows up to five linked branches.

Open **Organization → Branch master**. Filter by company to preselect an active parent when adding a branch. The code must be unique within that company. The company cannot change after creation. Inactive companies remain available for historical filtering.

## Lending

1. Add an item and choose grams or pieces. Units are permanent. Use display order to prioritize frequently used items.
2. Add a period with whole days and an annual percentage.
3. Add an appraisal range for an active item and period. End dates and upper amounts are excluded and optional. Try a sample value to preview the advance for one line. It is never submitted.
4. Open any row for details, audit information, editing or a confirmed status change. Inactive records remain available in the status filter.

Alt+I opens a create form. Alt+/ focuses search. Ctrl+S or Command+S saves from a form. Server search, status and item filters apply before pagination. Grid filters, saved grid layouts, local reviews, sorting and exports apply to the loaded page. The server supplies a next-page flag with no total count.

## Maintenance

The page modules define field metadata, display columns and response schemas. Common HTTP, form, lookup and grid code lives at feature level to keep all master contracts consistent. The existing demo loan workflow remains independent. See e2e/masters.spec.ts for intercepted API tests and content/model.test.ts for validation and rounding tests.
