# Pawn Broker Desktop

The Windows desktop app for Pawn Broker has its own copy of the screens. With the sibling `pawn-broker-web` present, edit shared files there. Either development server watches for web edits, and both builds sync first. Run `npm run sync:web` here to catch up manually. The app also works from its local copy when the web project is absent.

A conflicting desktop edit is preserved and reported. Merge it into web, make both copies match and rerun sync. Unchanged copies removed on web are archived in `.web-sync.local/removed/`. See [the sync guide](../pawn-broker-web/docs/desktop-sync.md).

## Run it

Use Node 24.

```
npm install
npm run dev
```

| Command             | Result                                                          |
| ------------------- | --------------------------------------------------------------- |
| `npm run dev`       | Open the app with live screens. Edits in `src` appear at once   |
| `npm start`         | Build everything and open the app as customers will see it      |
| `npm run installer` | Create the Windows installer in `release`                       |
| `npm run typecheck` | Check types                                                     |
| `npm run lint`      | Lint the code and check page folders                            |
| `npm test`          | Run the unit tests                                              |
| `npm run page`      | Create a new page. See [the page guide](src/features/README.md) |
| `npm run storybook` | Browse the components on their own                              |

Restart `npm run dev` after editing files in `electron`.

## Folders

```
electron/            the desktop side
  main.ts            starts the app
  config/            window, paths and security settings
  routes/            sends each request or screen message to a controller
  middleware/        checks and error handling that run before a controller
  controllers/       read a request, call services and answer
  services/          the actual work: server calls, printing, printers, settings
  windows/           the main window and the hidden print window
  menus/             the menu bar, including Printing
  preload/           the only link between the screens and the desktop side
  types/             shared types
src/                 the screens (React)
  app/               router and shared state
  api/               the client that calls the server
  components/        shared controls
  features/          pages, grouped by feature
```

A request travels in one direction: `route → middleware → controller → service`.

To add a desktop feature, put the work in a service, call it from a controller and add the controller to `routes/ipc.routes.ts` with its middleware. Then expose it to the screens in `preload/index.cts`.

[The UI guide](docs/ui-guide.md) was copied from the web project and explains the libraries the screens use. Its commands are for the web project, so use the table above here.

## Connect the server

Set `apiUrl` in `desktop.config.json` to the address of the API, for example `https://api.example.com/api`. Requests the screens send to `/api/...` go to that address. Rebuild the installer after a change. The file ships inside the app, so keep passwords and keys out of it.

## Printing

There are two ways to print. Both go through Windows, so QZ Tray is not needed.

- **Print buttons** open the Windows print window. To skip it, choose a printer in the **Printing** menu. That printer is then used by every Print button until **Ask every time** is chosen again.
- **Printer config** can save a printer and a number of copies for each document type. Its preview then shows a **Send** button that prints straight to that printer.

The paper size comes from the document, such as 60 × 40 mm for a packet label. The printer in Windows must have the matching paper loaded.

## Differences from the web project

The sync excludes these desktop-specific files:

- `src/features/auth/pages/login/api/trusted-origin.ts` recognizes the secure Electron origin and sends login requests through the local API bridge. Use HTTPS for remote API servers.
- `src/app/desktop.ts` calls the desktop side.
- `src/features/settings/pages/printer-config/api/printing.ts` replaces `api/qz.ts`, and `printing.test.ts` replaces `qz.test.ts`. `types/qz-tray.d.ts` and the `qz-tray` package are not used.
- `PrintPreview.tsx`, `PrinterSettings.tsx`, `PrinterConfigPage.tsx` and the README in the same feature use `printing.ts` and have different wording.
- `e2e/printers.spec.ts` checks the desktop wording.
- `package.json` leaves out `qz-tray`, `husky`, `lint-staged` and the Vite devtools packages.

The shared screens include the staff login, organization and lending masters, compact loan entry and table header settings. Sign-in requires a running API. For development the desktop app uses http://localhost:8080/api.

## Before giving it to customers

- The installer is not signed, so Windows warns people who run it. Signing needs a code signing certificate.
- The app does not update itself. A new version means running a new installer.
