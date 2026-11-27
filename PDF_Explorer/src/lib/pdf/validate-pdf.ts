import { PDFDocument } from "pdf-lib"

export interface PdfValidationResult {
  isValid: boolean
  pageCount: number
  error?: string
}

/**
 * Validates a PDF file by inspecting magic header bytes (%PDF-)
 * and loading with pdf-lib to detect encryption, corruption, and page count.
 */
export async function validatePdfDocument(
  file: File,
  maxSizeBytes = 100 * 1024 * 1024,
  maxSizeMb = 100
): Promise<PdfValidationResult> {
  if (file.size === 0) {
    return {
      isValid: false,
      pageCount: 0,
      error: `'${file.name}' is empty (0 bytes).`,
    }
  }

  if (file.size > maxSizeBytes) {
    return {
      isValid: false,
      pageCount: 0,
      error: `'${file.name}' exceeds the maximum limit of ${maxSizeMb} MB (${(file.size / (1024 * 1024)).toFixed(1)} MB).`,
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
        error: `'${file.name}' is password-protected and can't be merged. Remove its password and try again.`,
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

    return {
      isValid: true,
      pageCount: count,
    }
  } catch (err: any) {
    const message = (err?.message || "").toLowerCase()
    if (message.includes("password") || message.includes("encrypt")) {
      return {
        isValid: false,
        pageCount: 0,
        error: `'${file.name}' is password-protected and can't be merged. Remove its password and try again.`,
      }
    }
    return {
      isValid: false,
      pageCount: 0,
      error: `'${file.name}' is corrupted or unreadable.`,
    }
  }
}
