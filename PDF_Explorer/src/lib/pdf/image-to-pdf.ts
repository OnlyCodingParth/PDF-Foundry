import {
  PDFDocument,
  pushGraphicsState,
  popGraphicsState,
  rectangle,
  clip,
  endPath,
} from "pdf-lib"
import { DecodedImageMeta } from "./image-utils"
import { PageLayoutSettings, computePageLayout } from "./image-to-pdf-layout"
import { LIMITS } from "./image-to-pdf-config"

export interface CreatePdfProgress {
  current: number
  total: number
  percent: number
  statusText: string
}

export interface CreatePdfResult {
  blob: Blob
  bytes: Uint8Array
  pageCount: number
}

/**
 * Creates a combined PDF document from the supplied list of images in sequential order.
 */
export async function createPdfFromImages(
  images: DecodedImageMeta[],
  settings: PageLayoutSettings,
  options?: {
    signal?: AbortSignal
    onProgress?: (progress: CreatePdfProgress) => void
  }
): Promise<CreatePdfResult> {
  const { signal, onProgress } = options || {}

  if (signal?.aborted) {
    throw new DOMException("Conversion cancelled", "AbortError")
  }

  const pdfDoc = await PDFDocument.create()
  const total = images.length

  for (let i = 0; i < total; i++) {
    if (signal?.aborted) {
      throw new DOMException("Conversion cancelled", "AbortError")
    }

    const item = images[i]
    const percent = Math.round(((i + 1) / total) * 100)
    onProgress?.({
      current: i + 1,
      total,
      percent,
      statusText: `Adding image ${i + 1} of ${total}`,
    })

    const fileBytes = new Uint8Array(await item.file.arrayBuffer())

    // 1. Embed image
    let embeddedImg: any = null
    const needsCanvasPath =
      item.format === "webp" ||
      (item.format === "jpeg" && item.exifOrientation !== 1)

    if (!needsCanvasPath) {
      try {
        if (item.format === "jpeg") {
          embeddedImg = await pdfDoc.embedJpg(fileBytes)
        } else if (item.format === "png") {
          embeddedImg = await pdfDoc.embedPng(fileBytes)
        }
      } catch {
        // Fall back to canvas path on embed error
      }
    }

    // Canvas fallback / Re-encoding path for WEBP, rotated JPEG, or corrupt embeddings
    if (!embeddedImg) {
      let canvasBlob: Blob
      if (typeof createImageBitmap === "function") {
        const bmp = await createImageBitmap(item.file, { imageOrientation: "from-image" })
        const canvas = document.createElement("canvas")
        let cw = bmp.width
        let ch = bmp.height

        const area = cw * ch
        if (area > LIMITS.MAX_CANVAS_PIXELS) {
          const ratio = Math.sqrt(LIMITS.MAX_CANVAS_PIXELS / area) * 0.98
          cw = Math.round(cw * ratio)
          ch = Math.round(ch * ratio)
        }

        canvas.width = cw
        canvas.height = ch
        const ctx = canvas.getContext("2d")
        if (!ctx) throw new Error(`Failed 2D context for '${item.file.name}'`)
        ctx.drawImage(bmp, 0, 0, cw, ch)
        bmp.close()

        const mime = item.format === "png" || item.format === "webp" ? "image/png" : "image/jpeg"
        const quality = mime === "image/jpeg" ? 0.92 : undefined

        canvasBlob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Blob error"))), mime, quality)
        })

        canvas.width = 0
        canvas.height = 0
      } else {
        throw new Error(`Cannot decode image '${item.file.name}'`)
      }

      const canvasBytes = new Uint8Array(await canvasBlob.arrayBuffer())
      if (canvasBlob.type === "image/png") {
        embeddedImg = await pdfDoc.embedPng(canvasBytes)
      } else {
        embeddedImg = await pdfDoc.embedJpg(canvasBytes)
      }
    }

    // 2. Compute Layout with shared computePageLayout
    const layout = computePageLayout(item.width, item.height, settings)

    // Add page with computed dimensions (in points)
    const page = pdfDoc.addPage([layout.pageWidth, layout.pageHeight])

    // Convert top-left coordinates to PDF bottom-left coordinates
    // PDF y = pageHeight - (y + height)
    const pdfX = layout.imageRect.x
    const pdfY = layout.pageHeight - (layout.imageRect.y + layout.imageRect.height)
    const pdfW = layout.imageRect.width
    const pdfH = layout.imageRect.height

    // If clipToContent (e.g. fill-page), wrap with clipping operators
    if (layout.clipToContent) {
      const clipX = layout.contentRect.x
      const clipY = layout.pageHeight - (layout.contentRect.y + layout.contentRect.height)
      const clipW = layout.contentRect.width
      const clipH = layout.contentRect.height

      page.pushOperators(
        pushGraphicsState(),
        rectangle(clipX, clipY, clipW, clipH),
        clip(),
        endPath()
      )

      page.drawImage(embeddedImg, {
        x: pdfX,
        y: pdfY,
        width: pdfW,
        height: pdfH,
      })

      page.pushOperators(popGraphicsState())
    } else {
      page.drawImage(embeddedImg, {
        x: pdfX,
        y: pdfY,
        width: pdfW,
        height: pdfH,
      })
    }

    // Yield to event loop
    await new Promise((resolve) => setTimeout(resolve, 0))
  }

  if (signal?.aborted) {
    throw new DOMException("Conversion cancelled", "AbortError")
  }

  const pdfBytes = await pdfDoc.save({ useObjectStreams: true })
  const blob = new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" })

  return {
    blob,
    bytes: pdfBytes,
    pageCount: total,
  }
}
