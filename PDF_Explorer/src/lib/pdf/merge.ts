import { PDFDocument } from "pdf-lib"

export interface MergeProgress {
  currentFile: number
  totalFiles: number
  percent: number
  statusText: string
}

export type MergeProgressCallback = (progress: MergeProgress) => void

export interface MergeExecutionResult {
  blob: Blob
  totalPages: number
  bytes: number
}

/**
 * Pure TypeScript PDF merge engine.
 * Copies all pages from source PDF files into a single merged PDF document.
 */
export async function mergePdfDocuments(
  files: File[],
  options?: {
    onProgress?: MergeProgressCallback
    signal?: AbortSignal
  }
): Promise<MergeExecutionResult> {
  const { onProgress, signal } = options || {}

  if (signal?.aborted) {
    throw new DOMException("Merge cancelled", "AbortError")
  }

  const mergedDoc = await PDFDocument.create()
  let totalPages = 0
  const totalFiles = files.length

  for (let i = 0; i < totalFiles; i++) {
    if (signal?.aborted) {
      throw new DOMException("Merge cancelled", "AbortError")
    }

    const file = files[i]
    const percent = Math.round(5 + (i / totalFiles) * 85)
    onProgress?.({
      currentFile: i + 1,
      totalFiles,
      percent,
      statusText: `Merging file ${i + 1} of ${totalFiles}`,
    })

    const arrayBuffer = await file.arrayBuffer()
    if (signal?.aborted) {
      throw new DOMException("Merge cancelled", "AbortError")
    }

    const sourceDoc = await PDFDocument.load(arrayBuffer)
    const indices = sourceDoc.getPageIndices()

    if (indices.length > 0) {
      const copiedPages = await mergedDoc.copyPages(sourceDoc, indices)
      for (const page of copiedPages) {
        mergedDoc.addPage(page)
      }
      totalPages += copiedPages.length
    }

    // Yield to browser event loop
    await new Promise((r) => setTimeout(r, 0))
  }

  if (signal?.aborted) {
    throw new DOMException("Merge cancelled", "AbortError")
  }

  onProgress?.({
    currentFile: totalFiles,
    totalFiles,
    percent: 95,
    statusText: "Finalizing merged PDF...",
  })

  const mergedBytes = await mergedDoc.save({ useObjectStreams: true })
  const blob = new Blob([mergedBytes.buffer as ArrayBuffer], {
    type: "application/pdf",
  })

  onProgress?.({
    currentFile: totalFiles,
    totalFiles,
    percent: 100,
    statusText: "Merge complete!",
  })

  return {
    blob,
    totalPages,
    bytes: mergedBytes.byteLength,
  }
}
