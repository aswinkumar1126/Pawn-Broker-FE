# Guidance

- `content/topics.ts` explains fields and figures. Add a topic there and place `<HelpTip topic="…" />` beside the figure. Use the `field` option beside a form field.
- `content/guides.ts` holds the short instructions for each page. Beginner mode shows them at the top. The question mark in the header and Alt + H show them in every mode.
- The working mode is saved with the workspace options in `src/theme/workspace.ts`. Beginner explains pages, guides payments in three steps and leaves out the table design tools. Expert fits more on the screen and adds quick entry.
- Change the mode in the page header, or in Appearance, Experience.
