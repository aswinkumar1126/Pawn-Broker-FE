# Appearance persistence

The active theme loads before routing from `src/theme/preferences.ts`. The saved theme library and regional and privacy settings use separate browser storage keys in `local-settings.ts`. The hooks own in-memory state. Future account preference requests belong in this folder.

Saved themes include the validated visual preferences only. Preview changes apply to the workspace temporarily. Applying a theme saves it as the active theme. Leaving the library restores the previous settings. Resetting the visual defaults preserves the library, regional choices and privacy settings.

Use `useDisplay()` for read-only customer and financial values. Keep raw values for arithmetic, sorting, searching, typed inputs, printing and exports. Masking is a display preference and does not enforce access permissions.
