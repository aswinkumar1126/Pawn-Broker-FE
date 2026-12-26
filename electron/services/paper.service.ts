import type { WebContents, WebContentsPrintOptions } from 'electron'

const micronsPerMm = 1000
const named = { a3: 'A3', a4: 'A4', a5: 'A5', letter: 'Letter', legal: 'Legal' } as const

// The size and margin a document sets in its @page style.
const readPage = `(() => {
  const rules = [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules])
  const page = rules.findLast((rule) => rule instanceof CSSPageRule && rule.style.size)
  return page && { size: page.style.size, margin: page.style.margin }
})()`

export const paperService = {
  // Electron ignores @page when it prints, so pass the same values as options.
  async read(contents: WebContents): Promise<WebContentsPrintOptions> {
    const page = (await contents.executeJavaScript(readPage)) as
      { size: string; margin: string } | undefined
    if (!page) return {}
    const margins =
      parseFloat(page.margin) === 0 ? { margins: { marginType: 'none' as const } } : {}

    const exact = page.size.match(/^([\d.]+)mm ([\d.]+)mm$/)
    if (exact) {
      const [width, height] = exact.slice(1).map((mm) => Number(mm) * micronsPerMm)
      return { pageSize: { width, height }, ...margins }
    }

    const [name, orientation] = page.size.toLowerCase().split(' ')
    if (!(name in named)) return margins
    return {
      pageSize: named[name as keyof typeof named],
      landscape: orientation === 'landscape',
      ...margins,
    }
  },
}
