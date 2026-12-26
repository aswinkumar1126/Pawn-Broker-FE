import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('desktop', {
  printers: () => ipcRenderer.invoke('printers'),
  printDocument: (job: unknown) => ipcRenderer.invoke('print-document', job),
})

// Runs in every frame. react-to-print calls print() on a temporary frame, so each frame
// hands its finished document to the desktop side instead of opening the browser's window.
contextBridge.executeInMainWorld({
  func: (send: (html: string, title: string) => void) => {
    window.print = () => {
      const copy = document.documentElement.cloneNode(true) as HTMLElement
      const canvases = copy.querySelectorAll('canvas')
      // A copied canvas is blank, so keep its picture at the size the page gave it.
      document.querySelectorAll('canvas').forEach((canvas, i) => {
        const { width, height, display } = getComputedStyle(canvas)
        const image = document.createElement('img')
        image.src = canvas.toDataURL()
        image.className = canvas.className
        Object.assign(image.style, { width, height, display })
        canvases[i].replaceWith(image)
      })
      copy.querySelectorAll('script').forEach((script) => script.remove())
      send('<!doctype html>' + copy.outerHTML, document.title)
      window.dispatchEvent(new Event('afterprint'))
    }
  },
  args: [
    (html: string, title: string) => {
      void ipcRenderer.invoke('print', { html, title })
    },
  ],
})
