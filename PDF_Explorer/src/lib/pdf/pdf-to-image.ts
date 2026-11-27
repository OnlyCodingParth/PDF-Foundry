import { getPdfJs } from "../../services/thumbnailService"
import {
  ImageFormat,
  ImageQuality,
  ImageDpi,
  FORMAT_INFO,
  QUALITY_PRESETS,
  MAX_CANVAS_PIXELS,
  MAX_CANVAS_SIDE,
  MAX_OUTPUT_BYTES,
  PREVIEW_WIDTH,
} from "./pdf-to-image-config"

export interface ConvertedImage {
  pageNumber: number
  fileName: string
  blob: Blob
  previewBlob: Blob
  width: number
  height: number
  effectiveDpi: number
  bytes: number
}

export interface DownscaledPageInfo {
  pageNumber: number
  effectiveDpi: number
  width: number
  height: number
}

export interface ConvertOptions {
  pages: number[] // 1-based page numbers
  format: ImageFormat
  quality: ImageQuality
  dpi: ImageDpi
  signal?: AbortSignal
  onProgress?: (progress: {
    currentIndex: number
    total: number
    percent: number
    statusText: string
  }) => void
  baseName: string
  totalPdfPages: number
}

export interface ConvertResult {
  images: ConvertedImage[]
  totalBytes: number
  downscaledPages: DownscaledPageInfo[]
}

/**
 * Sanitizes base filename for image outputs without appending .pdf
 */
export function sanitizeImageBaseName(rawName: string): string {
  const withoutExt = rawName.replace(/\.pdf$/i, "")
  const cleaned = withoutExt.replace(/[\\/:*?"<>|]/g, "_").trim()
  return cleaned || "document"
}

/**
 * Converts selected PDF pages sequentially to images.
 */
export async function convertPdfToImages(
  pdfBytes: Uint8Array,
  options: ConvertOptions
): Promise<ConvertResult> {
  const {
    pages,
    format,
    quality,
    dpi,
    signal,
    onProgress,
    baseName,
    totalPdfPages,
  } = options

  if (signal?.aborted) {
    throw new DOMException("Conversion cancelled", "AbortError")
  }

  const pdfjs = await getPdfJs()
  // Clone ArrayBuffer because pdf.js transfers it
  const bytesCopy = pdfBytes.slice()
  const loadingTask = pdfjs.getDocument({
    data: bytesCopy,
    useSystemFonts: true,
  })

  let pdfDoc: any = null
  let activeRenderTask: any = null

  // Ensure abort handler cancels active render task
  const abortHandler = () => {
    if (activeRenderTask) {
      try {
        activeRenderTask.cancel()
      } catch {}
    }
  }

  if (signal) {
    signal.addEventListener("abort", abortHandler)
  }

  try {
    pdfDoc = await loadingTask.promise
    const total = pages.length
    const images: ConvertedImage[] = []
    const downscaledPages: DownscaledPageInfo[] = []
    let cumulativeBytes = 0

    const mime = FORMAT_INFO[format].mime
    const ext = FORMAT_INFO[format].ext
    const qualityVal = format === "jpg" ? QUALITY_PRESETS[quality].value : undefined
    const padWidth = Math.max(2, String(totalPdfPages).length)

    for (let i = 0; i < total; i++) {
      if (signal?.aborted) {
        throw new DOMException("Conversion cancelled", "AbortError")
      }

      const pageNum = pages[i]
      const percent = Math.round(((i + 1) / total) * 100)
      onProgress?.({
        currentIndex: i + 1,
        total,
        percent,
        statusText: `Converting page ${i + 1} of ${total}`,
      })

      const page = await pdfDoc.getPage(pageNum)
      let scale = dpi / 72
      let viewport = page.getViewport({ scale })

      let width = Math.round(viewport.width)
      let height = Math.round(viewport.height)
      let effectiveDpi: number = dpi

      // Check canvas limits
      const area = width * height
      if (area > MAX_CANVAS_PIXELS || width > MAX_CANVAS_SIDE || height > MAX_CANVAS_SIDE) {
        const areaRatio = Math.sqrt(MAX_CANVAS_PIXELS / area)
        const sideRatio = Math.min(MAX_CANVAS_SIDE / width, MAX_CANVAS_SIDE / height)
        const downscaleRatio = Math.min(areaRatio, sideRatio) * 0.98

        scale = scale * downscaleRatio
        viewport = page.getViewport({ scale })
        width = Math.round(viewport.width)
        height = Math.round(viewport.height)
        effectiveDpi = Math.round(dpi * downscaleRatio)

        downscaledPages.push({
          pageNumber: pageNum,
          effectiveDpi,
          width,
          height,
        })
      }

      // Create full-size canvas
      const canvas = document.createElement("canvas")
      canvas.width = width
      canvas.height = height

      const ctx = canvas.getContext("2d", { alpha: false })
      if (!ctx) {
        throw new Error(`Failed to obtain 2D canvas context for page ${pageNum}`)
      }

      // Fill with white background
      ctx.fillStyle = "#ffffff"
      ctx.fillRect(0, 0, width, height)

      // Render page
      activeRenderTask = page.render({
        canvasContext: ctx,
        viewport,
        canvas,
      })

      await activeRenderTask.promise
      activeRenderTask = null

      if (signal?.aborted) {
        throw new DOMException("Conversion cancelled", "AbortError")
      }

      // Encode full-size blob
      const fullBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => {
            if (!b) {
              reject(new Error(`Failed to encode image for page ${pageNum}`))
            } else {
              resolve(b)
            }
          },
          mime,
          qualityVal
        )
      })

      if (fullBlob.type && !fullBlob.type.startsWith(mime.split("/")[0])) {
        throw new Error(`Encoding type mismatch: expected ${mime}, got ${fullBlob.type}`)
      }

      cumulativeBytes += fullBlob.size
      if (cumulativeBytes > MAX_OUTPUT_BYTES) {
        throw new Error(
          "The output is too large. Select fewer pages, use JPG, or choose a lower resolution."
        )
      }

      // Create small preview blob (PREVIEW_WIDTH px wide)
      const previewCanvas = document.createElement("canvas")
      const previewScale = Math.min(1, PREVIEW_WIDTH / width)
      const pWidth = Math.max(1, Math.round(width * previewScale))
      const pHeight = Math.max(1, Math.round(height * previewScale))
      previewCanvas.width = pWidth
      previewCanvas.height = pHeight

      const pCtx = previewCanvas.getContext("2d", { alpha: false })
      if (pCtx) {
        pCtx.fillStyle = "#ffffff"
        pCtx.fillRect(0, 0, pWidth, pHeight)
        pCtx.drawImage(canvas, 0, 0, pWidth, pHeight)
      }

      const previewBlob = await new Promise<Blob>((resolve) => {
        previewCanvas.toBlob(
          (b) => resolve(b || fullBlob),
          "image/jpeg",
          0.7
        )
      })

      // Free canvas memory
      canvas.width = 0
      canvas.height = 0
      previewCanvas.width = 0
      previewCanvas.height = 0
      if (typeof page.cleanup === "function") {
        page.cleanup()
      }

      const paddedNum = String(pageNum).padStart(padWidth, "0")
      const fileName = `${baseName}-page-${paddedNum}.${ext}`

      images.push({
        pageNumber: pageNum,
        fileName,
        blob: fullBlob,
        previewBlob,
        width,
        height,
        effectiveDpi,
        bytes: fullBlob.size,
      })

      // Yield to event loop so UI / Cancel stays responsive
      await new Promise((resolve) => setTimeout(resolve, 0))
    }

    return {
      images,
      totalBytes: cumulativeBytes,
      downscaledPages,
    }
  } finally {
    if (signal) {
      signal.removeEventListener("abort", abortHandler)
    }
    if (pdfDoc) {
      try {
        pdfDoc.destroy()
      } catch {}
    }
  }
}
