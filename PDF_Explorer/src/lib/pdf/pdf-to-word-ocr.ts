import { ExtractedPage, Line, Span } from "./pdf-to-word-extract"
import { LIMITS } from "./pdf-to-word-config"

export interface OcrProgressUpdate {
  status: string
  progress: number // 0..1
}

/**
 * Lazy OCR processor using tesseract.js for scanned pages.
 */
export class OcrProcessor {
  private worker: any = null
  private isTerminated = false

  async init(onProgress?: (update: OcrProgressUpdate) => void): Promise<void> {
    if (this.worker) return

    // Dynamic import tesseract.js
    const { createWorker } = await import("tesseract.js")

    this.worker = await createWorker("eng", 1, {
      logger: (m: any) => {
        if (onProgress && m.status && typeof m.progress === "number") {
          onProgress({ status: m.status, progress: m.progress })
        }
      },
    })
  }

  /**
   * Recognizes text from a pdf.js page by rendering to canvas and running OCR.
   */
  async recognizePage(
    page: any,
    pageNumber: number,
    options?: {
      signal?: AbortSignal
      onProgress?: (progress: number) => void
    }
  ): Promise<ExtractedPage> {
    if (this.isTerminated || !this.worker) {
      throw new Error("OCR processor is not initialized or has been terminated")
    }

    if (options?.signal?.aborted) {
      throw new DOMException("OCR cancelled", "AbortError")
    }

    const unscaledViewport = page.getViewport({ scale: 1 })
    const widthPt = unscaledViewport.width
    const heightPt = unscaledViewport.height

    // Calculate scale capped by MAX_CANVAS_PIXELS
    let scale: number = LIMITS.OCR_RENDER_SCALE
    const estPixels = widthPt * scale * (heightPt * scale)
    if (estPixels > LIMITS.MAX_CANVAS_PIXELS) {
      scale = Math.sqrt(LIMITS.MAX_CANVAS_PIXELS / (widthPt * heightPt))
    }

    const viewport = page.getViewport({ scale })
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(viewport.width)
    canvas.height = Math.round(viewport.height)
    const ctx = canvas.getContext("2d", { willReadFrequently: true })

    if (!ctx) {
      throw new Error("Could not acquire canvas 2D context for OCR")
    }

    try {
      // Render page to canvas
      const renderTask = page.render({
        canvasContext: ctx,
        viewport,
        canvas,
      })

      await renderTask.promise

      if (options?.signal?.aborted) {
        throw new DOMException("OCR cancelled", "AbortError")
      }

      // Run recognition
      const result = await this.worker.recognize(canvas)

      if (options?.signal?.aborted) {
        throw new DOMException("OCR cancelled", "AbortError")
      }

      const lines: Line[] = []

      // Parse tesseract lines / words
      const tLines = result.data?.lines || []
      for (const tLine of tLines) {
        const text = (tLine.text || "").trim()
        if (!text) continue

        // Convert coordinates from canvas pixels to points
        const lineX = (tLine.bbox?.x0 || 0) / scale
        const lineY = (tLine.bbox?.y0 || 0) / scale
        const lineW = ((tLine.bbox?.x1 || 0) - (tLine.bbox?.x0 || 0)) / scale
        const lineH = ((tLine.bbox?.y1 || 0) - (tLine.bbox?.y0 || 0)) / scale
        const lineFontSize = Math.max(9, lineH * 0.85)

        // Filter words by confidence >= 30%
        const validWords = (tLine.words || []).filter((w: any) => (w.confidence ?? 100) >= 30)
        if (validWords.length === 0 && (tLine.confidence ?? 100) < 30) {
          continue
        }

        const spans: Span[] = [
          {
            text,
            x: lineX,
            width: lineW,
            fontSize: lineFontSize,
            bold: false,
            italic: false,
            fontFamily: "Calibri",
          },
        ]

        lines.push({
          x: lineX,
          y: lineY,
          width: lineW,
          height: lineH,
          fontSize: lineFontSize,
          spans,
        })
      }

      return {
        pageNumber,
        widthPt,
        heightPt,
        lines,
      }
    } finally {
      // Clean up canvas
      canvas.width = 0
      canvas.height = 0
    }
  }

  async terminate(): Promise<void> {
    if (this.isTerminated) return
    this.isTerminated = true
    if (this.worker) {
      try {
        await this.worker.terminate()
      } catch {
        // ignore
      }
      this.worker = null
    }
  }
}
