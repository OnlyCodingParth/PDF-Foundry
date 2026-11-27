import { PDFDocument } from "pdf-lib"
import { PaginatedPage } from "./word-to-pdf-paginate"
import {
  QualityOption,
  QUALITY_PRESETS,
  MAX_CANVAS_PIXELS,
} from "./word-to-pdf-config"

export interface ConversionProgressUpdate {
  phase: "preparing" | "rendering" | "saving"
  current?: number
  total?: number
  percentage?: number
}

export interface ConvertWordOptions {
  pages: PaginatedPage[]
  quality: QualityOption
  baseFilename: string
  signal?: AbortSignal
  onProgress?: (update: ConversionProgressUpdate) => void
}

export interface ConvertWordResult {
  pdfBlob: Blob
  pageCount: number
  warnings: string[]
}

// Convert HTMLCanvasElement to Blob with Promise
function canvasToBlobAsync(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob)
        else reject(new Error("Canvas to Blob conversion failed"))
      },
      type,
      quality
    )
  })
}

export async function convertPagesToPdf({
  pages,
  quality,
  baseFilename,
  signal,
  onProgress,
}: ConvertWordOptions): Promise<ConvertWordResult> {
  const warnings: string[] = []
  const preset = QUALITY_PRESETS[quality]
  const totalPages = pages.length

  if (signal?.aborted) {
    throw new DOMException("Conversion cancelled", "AbortError")
  }

  onProgress?.({
    phase: "preparing",
    current: 0,
    total: totalPages,
    percentage: 0,
  })

  // Create new PDF document
  const pdfDoc = await PDFDocument.create()
  pdfDoc.setTitle(baseFilename)
  pdfDoc.setProducer("PDF Foundry")
  pdfDoc.setCreator("PDF Foundry")

  const { domToCanvas } = await import("modern-screenshot")

  let addedPageCount = 0

  for (let i = 0; i < totalPages; i++) {
    if (signal?.aborted) {
      throw new DOMException("Conversion cancelled", "AbortError")
    }

    const page = pages[i]
    let pageScale = preset.scale

    // Check canvas pixel bounds
    const estWidth = page.element.offsetWidth * pageScale
    const estHeight = page.element.offsetHeight * pageScale
    if (estWidth * estHeight > MAX_CANVAS_PIXELS) {
      pageScale = Math.sqrt(MAX_CANVAS_PIXELS / (page.element.offsetWidth * page.element.offsetHeight))
      warnings.push(`Page ${i + 1} was rendered at a slightly reduced scale to fit browser memory limits.`)
    }

    const currentPercentage = Math.round(((i + 0.1) / totalPages) * 100)
    onProgress?.({
      phase: "rendering",
      current: i + 1,
      total: totalPages,
      percentage: Math.min(Math.max(currentPercentage, 5), 95),
    })

    // Rasterise page element with modern-screenshot
    const canvas = await domToCanvas(page.element, {
      scale: pageScale,
      backgroundColor: "#FFFFFF",
    })

    if (signal?.aborted) {
      canvas.width = 0
      canvas.height = 0
      throw new DOMException("Conversion cancelled", "AbortError")
    }

    // Check if oversized slice needed
    const targetHeightPx = (page.heightPt * 4) / 3 * pageScale
    if (canvas.height > targetHeightPx * 1.25) {
      // Split canvas into strips
      const stripHeight = targetHeightPx
      const numStrips = Math.ceil(canvas.height / stripHeight)

      for (let s = 0; s < numStrips; s++) {
        const sliceCanvas = document.createElement("canvas")
        sliceCanvas.width = canvas.width
        const currentStripH = Math.min(stripHeight, canvas.height - s * stripHeight)
        sliceCanvas.height = currentStripH

        const ctx = sliceCanvas.getContext("2d")
        if (ctx) {
          ctx.drawImage(
            canvas,
            0,
            s * stripHeight,
            canvas.width,
            currentStripH,
            0,
            0,
            canvas.width,
            currentStripH
          )
        }

        const stripBlob = await canvasToBlobAsync(
          sliceCanvas,
          preset.format,
          preset.quality
        )
        const stripBytes = new Uint8Array(await stripBlob.arrayBuffer())

        const image =
          preset.format === "image/png"
            ? await pdfDoc.embedPng(stripBytes)
            : await pdfDoc.embedJpg(stripBytes)

        const pdfPage = pdfDoc.addPage([page.widthPt, page.heightPt])
        pdfPage.drawImage(image, {
          x: 0,
          y: page.heightPt - (currentStripH / pageScale * 3 / 4),
          width: page.widthPt,
          height: (currentStripH / pageScale * 3 / 4),
        })
        addedPageCount++

        sliceCanvas.width = 0
        sliceCanvas.height = 0
      }
    } else {
      // Standard page
      const blob = await canvasToBlobAsync(
        canvas,
        preset.format,
        preset.quality
      )
      const imageBytes = new Uint8Array(await blob.arrayBuffer())

      const image =
        preset.format === "image/png"
          ? await pdfDoc.embedPng(imageBytes)
          : await pdfDoc.embedJpg(imageBytes)

      const pdfPage = pdfDoc.addPage([page.widthPt, page.heightPt])
      pdfPage.drawImage(image, {
        x: 0,
        y: 0,
        width: page.widthPt,
        height: page.heightPt,
      })
      addedPageCount++
    }

    // Release canvas
    canvas.width = 0
    canvas.height = 0

    // Yield to browser event loop
    await new Promise((resolve) => setTimeout(resolve, 0))
  }

  if (signal?.aborted) {
    throw new DOMException("Conversion cancelled", "AbortError")
  }

  onProgress?.({
    phase: "saving",
    current: totalPages,
    total: totalPages,
    percentage: 98,
  })

  const pdfBytes = await pdfDoc.save({ useObjectStreams: true })
  const pdfBlob = new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" })

  onProgress?.({
    phase: "saving",
    current: totalPages,
    total: totalPages,
    percentage: 100,
  })

  return {
    pdfBlob,
    pageCount: addedPageCount,
    warnings,
  }
}
