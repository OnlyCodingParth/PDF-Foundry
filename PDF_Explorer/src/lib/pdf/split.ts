import { PDFDocument } from "pdf-lib"

export interface SplitProgress {
  currentFile: number
  totalFiles: number
  percent: number
  statusText: string
}

export interface SplitOutputFile {
  blob: Blob
  bytes: Uint8Array
  pageCount: number
  name: string
  rangeLabel: string
}

export interface ExtractResult {
  blob: Blob
  bytes: Uint8Array
  pageCount: number
  name: string
}

export interface SplitResult {
  files: SplitOutputFile[]
}

/**
 * Extracts specified pages in their original ascending order into a single PDF.
 */
export async function extractPages(
  srcDoc: PDFDocument,
  pageNumbers: number[],
  fileName: string,
  options?: { signal?: AbortSignal }
): Promise<ExtractResult> {
  const signal = options?.signal
  if (signal?.aborted) {
    throw new DOMException("Split cancelled", "AbortError")
  }

  // Ascending order, 0-based indices
  const sorted = Array.from(new Set(pageNumbers)).sort((a, b) => a - b)
  const indices = sorted.map((p) => p - 1)

  const newDoc = await PDFDocument.create()
  const copiedPages = await newDoc.copyPages(srcDoc, indices)

  for (const page of copiedPages) {
    newDoc.addPage(page)
  }

  if (signal?.aborted) {
    throw new DOMException("Split cancelled", "AbortError")
  }

  const pdfBytes = await newDoc.save({ useObjectStreams: true })
  const blob = new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" })

  return {
    blob,
    bytes: pdfBytes,
    pageCount: copiedPages.length,
    name: fileName,
  }
}

/**
 * Splits document into multiple files based on page number groups.
 */
export async function splitDocument(
  srcDoc: PDFDocument,
  groups: { pages: number[]; name: string; rangeLabel: string }[],
  options?: {
    onProgress?: (progress: SplitProgress) => void
    signal?: AbortSignal
  }
): Promise<SplitResult> {
  const { onProgress, signal } = options || {}
  const totalFiles = groups.length
  const files: SplitOutputFile[] = []

  for (let i = 0; i < totalFiles; i++) {
    if (signal?.aborted) {
      throw new DOMException("Split cancelled", "AbortError")
    }

    const group = groups[i]
    const percent = Math.round(((i + 1) / totalFiles) * 100)
    onProgress?.({
      currentFile: i + 1,
      totalFiles,
      percent,
      statusText: `Creating file ${i + 1} of ${totalFiles}`,
    })

    const indices = group.pages.map((p) => p - 1)
    const newDoc = await PDFDocument.create()
    const copiedPages = await newDoc.copyPages(srcDoc, indices)

    for (const page of copiedPages) {
      newDoc.addPage(page)
    }

    if (signal?.aborted) {
      throw new DOMException("Split cancelled", "AbortError")
    }

    const pdfBytes = await newDoc.save({ useObjectStreams: true })
    const blob = new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" })

    files.push({
      blob,
      bytes: pdfBytes,
      pageCount: copiedPages.length,
      name: group.name,
      rangeLabel: group.rangeLabel,
    })

    // Yield to the event loop between files
    await new Promise((resolve) => setTimeout(resolve, 0))
  }

  return { files }
}
