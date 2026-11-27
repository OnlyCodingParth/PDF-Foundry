import { getPdfJs } from "./thumbnailService"
import { THUMB_CONCURRENCY, THUMB_TARGET_WIDTH } from "../lib/pdf/splitter-config"

interface RenderTask {
  pageNumber: number
  resolve: (url: string | null) => void
}

export class PdfPageRenderService {
  private pdfDoc: any = null
  private objectUrls: Map<number, string> = new Map()
  private pageAspectRatios: Map<number, number> = new Map()
  private activeRenders = 0
  private queue: RenderTask[] = []
  private isDestroyed = false

  async loadDocument(fileBytes: Uint8Array): Promise<number> {
    this.destroy()
    this.isDestroyed = false

    const pdfjs = await getPdfJs()
    // pdf.js transfers/detaches ArrayBuffer, so pass a clone
    const bytesCopy = fileBytes.slice()
    const loadingTask = pdfjs.getDocument({
      data: bytesCopy,
      useSystemFonts: true,
    })

    this.pdfDoc = await loadingTask.promise
    return this.pdfDoc.numPages
  }

  getAspectRatio(pageNumber: number): number {
    return this.pageAspectRatios.get(pageNumber) || 1.414 // Default A4 aspect ratio (height / width)
  }

  getCachedUrl(pageNumber: number): string | null {
    return this.objectUrls.get(pageNumber) || null
  }

  renderPage(pageNumber: number): Promise<string | null> {
    if (this.isDestroyed || !this.pdfDoc) {
      return Promise.resolve(null)
    }

    if (this.objectUrls.has(pageNumber)) {
      return Promise.resolve(this.objectUrls.get(pageNumber)!)
    }

    return new Promise((resolve) => {
      this.queue.push({ pageNumber, resolve })
      this.processQueue()
    })
  }

  private async processQueue() {
    if (this.isDestroyed || this.activeRenders >= THUMB_CONCURRENCY || this.queue.length === 0) {
      return
    }

    const task = this.queue.shift()
    if (!task) return

    this.activeRenders++

    try {
      if (this.objectUrls.has(task.pageNumber)) {
        task.resolve(this.objectUrls.get(task.pageNumber)!)
      } else {
        const url = await this.renderPageInternal(task.pageNumber)
        if (url) {
          this.objectUrls.set(task.pageNumber, url)
        }
        task.resolve(url)
      }
    } catch (err) {
      console.warn(`Failed to render page ${task.pageNumber}:`, err)
      task.resolve(null)
    } finally {
      this.activeRenders--
      this.processQueue()
    }
  }

  private async renderPageInternal(pageNumber: number): Promise<string | null> {
    if (this.isDestroyed || !this.pdfDoc) return null

    try {
      const page = await this.pdfDoc.getPage(pageNumber)
      const unscaledViewport = page.getViewport({ scale: 1.0 })
      const aspectRatio = unscaledViewport.height / unscaledViewport.width
      this.pageAspectRatios.set(pageNumber, aspectRatio)

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const scale = (THUMB_TARGET_WIDTH / unscaledViewport.width) * dpr
      const viewport = page.getViewport({ scale })

      const canvas = document.createElement("canvas")
      canvas.width = Math.floor(viewport.width)
      canvas.height = Math.floor(viewport.height)

      const ctx = canvas.getContext("2d", { alpha: false })
      if (!ctx) return null

      ctx.fillStyle = "#ffffff"
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      await page.render({
        canvasContext: ctx,
        viewport,
        canvas,
      }).promise

      return new Promise<string | null>((resolve) => {
        canvas.toBlob(
          (blob) => {
            if (blob && !this.isDestroyed) {
              const url = URL.createObjectURL(blob)
              resolve(url)
            } else {
              resolve(null)
            }
          },
          "image/jpeg",
          0.8
        )
      })
    } catch (err) {
      return null
    }
  }

  destroy() {
    this.isDestroyed = true
    this.queue = []
    this.activeRenders = 0

    for (const url of this.objectUrls.values()) {
      try {
        URL.revokeObjectURL(url)
      } catch {}
    }
    this.objectUrls.clear()
    this.pageAspectRatios.clear()

    if (this.pdfDoc) {
      try {
        this.pdfDoc.destroy()
      } catch {}
      this.pdfDoc = null
    }
  }
}
