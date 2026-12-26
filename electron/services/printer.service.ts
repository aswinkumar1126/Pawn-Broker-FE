import type { WebContents } from 'electron'
import { settingsService } from './settings.service.ts'

export const printerService = {
  list: (contents: WebContents) => contents.getPrintersAsync(),
  selected: () => settingsService.read().printer,
  select: (printer?: string) => settingsService.save({ printer }),
  async requireAvailable(contents: WebContents, printer: string) {
    const printers = await this.list(contents)
    if (!printers.some(({ name }) => name === printer)) {
      throw new Error(
        `The printer "${printer}" was not found. Check that it is on, or choose another.`,
      )
    }
  },
}
