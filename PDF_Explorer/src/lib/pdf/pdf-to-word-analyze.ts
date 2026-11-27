import { getPdfJs } from "../../services/thumbnailService"
import { LIMITS, DocumentClassification, PageClassification } from "./pdf-to-word-config"

export interface PageAnalysis {
  pageNumber: number
  classification: PageClassification
  charCount: number
  hasImages: boolean
  widthPt: number
  heightPt: number
}

export interface DocumentAnalysis {
  pageCount: number
  classification: DocumentClassification
  pages: PageAnalysis[]
  textPageCount: number
  scannedPageCount: number
  blankPageCount: number
  badgeText: string
  recommendedMode: "standard" | "ocr"
}

/**
 * Validates that the file has a %PDF- signature in the first 1024 bytes.
 */
export async function validatePdfSignature(file: File): Promise<boolean> {
  if (file.size < 5) return false
  try {
    const headerSlice = await file.slice(0, 1024).arrayBuffer()
    const bytes = new Uint8Array(headerSlice)
    for (let i = 0; i <= bytes.length - 5; i++) {
      if (
        bytes[i] === 0x25 && // %
        bytes[i + 1] === 0x50 && // P
        bytes[i + 2] === 0x44 && // D
        bytes[i + 3] === 0x46 && // F
        bytes[i + 4] === 0x2d // -
      ) {
        return true
      }
    }
    return false
  } catch {
    return false
  }
}

/**
 * Analyzes a PDF document's structure, page by page, classifying text and scanned pages.
 */
export async function analyzePdfDocument(
  file: File,
  options?: {
    signal?: AbortSignal
    onProgress?: (analyzedPages: number, totalPages: number) => void
  }
): Promise<DocumentAnalysis> {
  const pdfjs = await getPdfJs()
  const arrayBuffer = await file.arrayBuffer()
  const bytes = new Uint8Array(arrayBuffer)

  if (options?.signal?.aborted) {
    throw new DOMException("Analysis cancelled", "AbortError")
  }

  const loadingTask = pdfjs.getDocument({
    data: bytes.slice(),
    useSystemFonts: true,
  })

  let pdf: any = null
  try {
    pdf = await loadingTask.promise
    const totalPages = pdf.numPages
    const pages: PageAnalysis[] = []

    // Map image operation IDs in pdfjs.OPS
    const imageOps = new Set<number>()
    if (pdfjs.OPS) {
      if (pdfjs.OPS.paintImageXObject !== undefined) imageOps.add(pdfjs.OPS.paintImageXObject)
      if (pdfjs.OPS.paintInlineImageXObject !== undefined) imageOps.add(pdfjs.OPS.paintInlineImageXObject)
      if (pdfjs.OPS.paintImageMaskXObject !== undefined) imageOps.add(pdfjs.OPS.paintImageMaskXObject)
    }

    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      if (options?.signal?.aborted) {
        throw new DOMException("Analysis cancelled", "AbortError")
      }

      const page = await pdf.getPage(pageNum)
      const viewport = page.getViewport({ scale: 1 })
      const widthPt = viewport.width
      const heightPt = viewport.height

      // 1. Text content analysis
      let nonWhitespaceChars = 0
      try {
        const textContent = await page.getTextContent()
        for (const item of textContent.items) {
          if ("str" in item && typeof item.str === "string") {
            nonWhitespaceChars += item.str.replace(/\s/g, "").length
          }
        }
      } catch (textErr) {
        console.warn(`Text extraction warning on page ${pageNum}:`, textErr)
      }

      // 2. Image operator analysis
      let hasImages = false
      try {
        const opList = await page.getOperatorList()
        for (let i = 0; i < opList.fnArray.length; i++) {
          if (imageOps.has(opList.fnArray[i])) {
            hasImages = true
            break
          }
        }
      } catch (opErr) {
        console.warn(`Operator list inspection warning on page ${pageNum}:`, opErr)
      }

      // Classify page
      let classification: PageClassification = "blank"
      if (nonWhitespaceChars >= LIMITS.TEXT_PAGE_MIN_CHARS) {
        classification = "text"
      } else if (hasImages) {
        classification = "image"
      }

      pages.push({
        pageNumber: pageNum,
        classification,
        charCount: nonWhitespaceChars,
        hasImages,
        widthPt,
        heightPt,
      })

      if (options?.onProgress) {
        options.onProgress(pageNum, totalPages)
      }

      // Yield between pages to keep UI fluid
      await new Promise((resolve) => setTimeout(resolve, 0))
    }

    // Document-level classification
    const textPages = pages.filter((p) => p.classification === "text").length
    const scannedPages = pages.filter((p) => p.classification === "image").length
    const blankPages = pages.filter((p) => p.classification === "blank").length
    const nonBlankTotal = textPages + scannedPages

    let classification: DocumentClassification = "empty"
    let badgeText = "Empty PDF"
    let recommendedMode: "standard" | "ocr" = "standard"

    if (nonBlankTotal === 0) {
      classification = "empty"
      badgeText = "Empty PDF"
    } else if (scannedPages === 0) {
      classification = "text"
      badgeText = "Text-based PDF"
      recommendedMode = "standard"
    } else if (textPages === 0) {
      classification = "scanned"
      badgeText = "Scanned PDF"
      recommendedMode = "ocr"
    } else {
      classification = "mixed"
      badgeText = "Mixed PDF"
      recommendedMode = "ocr"
    }

    return {
      pageCount: totalPages,
      classification,
      pages,
      textPageCount: textPages,
      scannedPageCount: scannedPages,
      blankPageCount: blankPages,
      badgeText,
      recommendedMode,
    }
  } finally {
    if (pdf) {
      try {
        pdf.cleanup()
      } catch {
        // ignore
      }
    }
    try {
      loadingTask.destroy()
    } catch {
      // ignore
    }
  }
}
