import { PDFDocument } from "pdf-lib"
import { MAX_FILE_BYTES, MAX_FILE_SIZE_MB, MAX_PAGES } from "./splitter-config"

export interface SplitterValidationResult {
  isValid: boolean
  pageCount: number
  error?: string
}

/**
 * Validates a PDF file specifically for the PDF Splitter tool.
 */
export async function validateSplitterPdf(file: File): Promise<SplitterValidationResult> {
  if (file.size === 0) {
    return {
      isValid: false,
      pageCount: 0,
      error: `'${file.name}' is empty (0 bytes).`,
    }
  }

  if (file.size > MAX_FILE_BYTES) {
    return {
      isValid: false,
      pageCount: 0,
      error: `'${file.name}' exceeds the maximum limit of ${MAX_FILE_SIZE_MB} MB (${(file.size / (1024 * 1024)).toFixed(1)} MB).`,
    }
  }

  // Check magic header bytes (%PDF-)
  try {
    const headerBuffer = await file.slice(0, 5).arrayBuffer()
    const headerBytes = new Uint8Array(headerBuffer)
    const magic = String.fromCharCode(...headerBytes)
    if (magic !== "%PDF-") {
      return {
        isValid: false,
        pageCount: 0,
        error: `'${file.name}' is not a valid PDF document (missing %PDF- header).`,
      }
    }
  } catch {
    return {
      isValid: false,
      pageCount: 0,
      error: `Could not read header bytes of '${file.name}'.`,
    }
  }

  // Validate with pdf-lib
  try {
    const arrayBuffer = await file.arrayBuffer()
    const doc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true })

    if (doc.isEncrypted) {
      return {
        isValid: false,
        pageCount: 0,
        error: "This PDF is password-protected and can't be split. Remove its password and try again.",
      }
    }

    const count = doc.getPageCount()
    if (count === 0) {
      return {
        isValid: false,
        pageCount: 0,
        error: `'${file.name}' contains no pages.`,
      }
    }

    if (count > MAX_PAGES) {
      return {
        isValid: false,
        pageCount: 0,
        error: `'${file.name}' has ${count.toLocaleString()} pages, exceeding the maximum limit of ${MAX_PAGES.toLocaleString()} pages.`,
      }
    }

    return {
      isValid: true,
      pageCount: count,
    }
  } catch (err: any) {
    return {
      isValid: false,
      pageCount: 0,
      error: `'${file.name}' is corrupted or cannot be read.`,
    }
  }
}
