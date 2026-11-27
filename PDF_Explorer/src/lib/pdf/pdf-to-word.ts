import { getPdfJs } from "../../services/thumbnailService"
import { ConversionMode, LayoutPreference } from "./pdf-to-word-config"
import { extractTextFromPdfPage, ExtractedPage } from "./pdf-to-word-extract"
import { OcrProcessor } from "./pdf-to-word-ocr"
import { buildDocumentModel } from "./pdf-to-word-layout"
import { buildDocxBlob } from "./docx-writer"
import { DocumentAnalysis } from "./pdf-to-word-analyze"

export interface ConversionSettings {
  mode: ConversionMode
  layout: LayoutPreference
}

export interface ConversionProgressInfo {
  percent: number // 0..100
  status: string
}

export interface ConversionResult {
  blob: Blob
  pageCount: number
  bytes: number
  ocrPageCount: number
  textPreview: string
  warnings: string[]
}

/**
 * Sanitizes a user-provided or default filename, forcing .docx extension.
 */
export function sanitizeDocxFilename(name: string, fallback = "Converted-Document.docx"): string {
  let clean = name.replace(/[<>:"/\\|?*\u0000-\u001F]/g, "").trim()
  // Strip trailing dots and spaces
  clean = clean.replace(/[\.\s]+$/, "")
  // Remove existing .pdf or .docx
  clean = clean.replace(/\.(docx|pdf)$/i, "")
  if (!clean) clean = fallback.replace(/\.docx$/i, "")
  return `${clean}.docx`
}

/**
 * Main orchestrator: converts a PDF file to a valid DOCX Blob in-browser.
 */
export async function convertPdfToDocx(
  file: File,
  settings: ConversionSettings,
  analysis: DocumentAnalysis,
  options?: {
    signal?: AbortSignal
    onProgress?: (progress: ConversionProgressInfo) => void
  }
): Promise<ConversionResult> {
  const pdfjs = await getPdfJs()
  const arrayBuffer = await file.arrayBuffer()
  const bytes = new Uint8Array(arrayBuffer)

  if (options?.signal?.aborted) {
    throw new DOMException("Conversion cancelled", "AbortError")
  }

  const loadingTask = pdfjs.getDocument({
    data: bytes.slice(),
    useSystemFonts: true,
  })

  let pdf: any = null
  let ocrProcessor: OcrProcessor | null = null

  try {
    pdf = await loadingTask.promise
    const totalPages = pdf.numPages
    const extractedPages: ExtractedPage[] = []
    let ocrPagesCount = 0

    // Weighting: OCR page takes ~10x text page
    // Calculate total progress units
    const pageWeights = analysis.pages.map((p) => {
      const isOcr = settings.mode === "ocr" && p.classification === "image"
      return isOcr ? 10 : 1
    })
    const totalUnits = pageWeights.reduce((a, b) => a + b, 0) || 1
    let completedUnits = 0

    // Initialize OCR processor if needed
    const needsOcr =
      settings.mode === "ocr" &&
      analysis.pages.some((p) => p.classification === "image")

    if (needsOcr) {
      options?.onProgress?.({
        percent: 2,
        status: "Initializing OCR engine...",
      })
      ocrProcessor = new OcrProcessor()
      await ocrProcessor.init((update) => {
        // OCR logger update
      })
    }

    // Process each page
    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      if (options?.signal?.aborted) {
        throw new DOMException("Conversion cancelled", "AbortError")
      }

      const pageAnalysis = analysis.pages[pageNum - 1]
      const isOcrPage = settings.mode === "ocr" && pageAnalysis?.classification === "image"

      const page = await pdf.getPage(pageNum)

      let extracted: ExtractedPage
      if (isOcrPage && ocrProcessor) {
        ocrPagesCount++
        options?.onProgress?.({
          percent: Math.round((completedUnits / totalUnits) * 90),
          status: `Recognizing text on page ${pageNum} of ${totalPages} (OCR)...`,
        })

        extracted = await ocrProcessor.recognizePage(page, pageNum, {
          signal: options?.signal,
        })
      } else {
        options?.onProgress?.({
          percent: Math.round((completedUnits / totalUnits) * 90),
          status: `Reading page ${pageNum} of ${totalPages}...`,
        })

        extracted = await extractTextFromPdfPage(page, pageNum)
      }

      extractedPages.push(extracted)
      completedUnits += pageWeights[pageNum - 1] || 1

      options?.onProgress?.({
        percent: Math.min(92, Math.round((completedUnits / totalUnits) * 90)),
        status: `Processed page ${pageNum} of ${totalPages}`,
      })

      // Yield between pages
      await new Promise((r) => setTimeout(r, 0))
    }

    // Step 3: Build document model
    options?.onProgress?.({
      percent: 94,
      status: "Building Word document structure...",
    })

    const title = file.name.replace(/\.pdf$/i, "")
    const docModel = buildDocumentModel(extractedPages, settings.layout, title)

    // Step 4: Write DOCX
    options?.onProgress?.({
      percent: 98,
      status: "Finalizing DOCX package...",
    })

    const blob = buildDocxBlob(docModel)

    // Extract text preview (first ~300 chars)
    let fullText = ""
    for (const p of extractedPages) {
      for (const l of p.lines) {
        const lineStr = l.spans.map((s) => s.text).join("")
        fullText += lineStr + "\n"
        if (fullText.length > 500) break
      }
      if (fullText.length > 500) break
    }

    const textPreview =
      fullText.trim().slice(0, 320) + (fullText.length > 320 ? "…" : "")

    const warnings: string[] = []
    warnings.push("Embedded images and drawings are not carried into the Word document.")
    if (ocrPagesCount === 0 && settings.mode === "ocr") {
      warnings.push("All pages had selectable text and were converted directly without OCR.")
    }

    options?.onProgress?.({
      percent: 100,
      status: "Conversion complete!",
    })

    return {
      blob,
      pageCount: totalPages,
      bytes: blob.size,
      ocrPageCount: ocrPagesCount,
      textPreview: textPreview || "(No text content found in document)",
      warnings,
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
    if (ocrProcessor) {
      await ocrProcessor.terminate()
    }
  }
}
