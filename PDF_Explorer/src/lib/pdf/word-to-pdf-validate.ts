import { unzipSync } from "fflate"
import { MAX_FILE_BYTES } from "./word-to-pdf-config"

export interface ValidationSuccess {
  valid: true
  file: File
  buffer: ArrayBuffer
  hasAdvancedElements: boolean
}

export interface ValidationFailure {
  valid: false
  error: string
  isLegacyDoc?: boolean
  isEncrypted?: boolean
}

export type ValidationResult = ValidationSuccess | ValidationFailure

// Helper to check for UTF-16LE substring in Uint8Array
function hasUtf16LEString(bytes: Uint8Array, str: string): boolean {
  const target = new Uint8Array(str.length * 2)
  for (let i = 0; i < str.length; i++) {
    target[i * 2] = str.charCodeAt(i)
    target[i * 2 + 1] = 0
  }

  // Scan through bytes
  const limit = bytes.length - target.length
  for (let i = 0; i <= limit; i++) {
    let match = true
    for (let j = 0; j < target.length; j++) {
      if (bytes[i + j] !== target[j]) {
        match = false
        break
      }
    }
    if (match) return true
  }
  return false
}

export async function validateWordDocument(file: File): Promise<ValidationResult> {
  if (file.size === 0) {
    return {
      valid: false,
      error: "The selected file is empty (0 bytes).",
    }
  }

  if (file.size > MAX_FILE_BYTES) {
    return {
      valid: false,
      error: "File exceeds the 50 MB size limit.",
    }
  }

  let buffer: ArrayBuffer
  try {
    buffer = await file.arrayBuffer()
  } catch {
    return {
      valid: false,
      error: "Could not read this file from your device.",
    }
  }

  const bytes = new Uint8Array(buffer)

  // 1. Check for Compound File Binary (OLE/CFB: D0 CF 11 E0 A1 B1 1A E1)
  const isCfb =
    bytes.length >= 8 &&
    bytes[0] === 0xd0 &&
    bytes[1] === 0xcf &&
    bytes[2] === 0x11 &&
    bytes[3] === 0xe0 &&
    bytes[4] === 0xa1 &&
    bytes[5] === 0xb1 &&
    bytes[6] === 0x1a &&
    bytes[7] === 0xe1

  if (isCfb) {
    const scanSlice = bytes.subarray(0, Math.min(bytes.length, 65536))
    const isEncrypted =
      hasUtf16LEString(scanSlice, "EncryptedPackage") ||
      hasUtf16LEString(scanSlice, "EncryptionInfo")

    if (isEncrypted) {
      return {
        valid: false,
        error:
          "This document is password-protected. Open it in Word, remove the password, save it, and try again.",
        isEncrypted: true,
      }
    }

    return {
      valid: false,
      error:
        "Legacy .doc files can't be converted in the browser. Open the file in Word, LibreOffice or Google Docs, save it as .docx, and upload that file.",
      isLegacyDoc: true,
    }
  }

  // 2. Check for ZIP signature (50 4B 03 04)
  const isZip =
    bytes.length >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    bytes[2] === 0x03 &&
    bytes[3] === 0x04

  if (!isZip) {
    return {
      valid: false,
      error: "This file is not a valid Word document.",
    }
  }

  // 3. Inspect ZIP archive contents
  let unzipped: Record<string, Uint8Array>
  try {
    unzipped = unzipSync(bytes)
  } catch {
    return {
      valid: false,
      error: "This document appears to be damaged and can't be read.",
    }
  }

  const files = Object.keys(unzipped)

  // Check if it is Excel or PowerPoint
  const isExcel = files.some((f) => f.startsWith("xl/"))
  const isPpt = files.some((f) => f.startsWith("ppt/"))

  if (isExcel || isPpt) {
    return {
      valid: false,
      error: "This is an Excel/PowerPoint file, not a Word document.",
    }
  }

  // Must have [Content_Types].xml and word/document.xml
  const contentTypesKey = files.find((f) => f.toLowerCase() === "[content_types].xml")
  const documentKey = files.find((f) => f.toLowerCase() === "word/document.xml")

  if (!contentTypesKey || !documentKey) {
    return {
      valid: false,
      error: "This document appears to be damaged and can't be read.",
    }
  }

  // Check [Content_Types].xml for document type
  const decoder = new TextDecoder()
  const contentTypesXml = decoder.decode(unzipped[contentTypesKey])

  if (
    contentTypesXml.includes("macroEnabled.main+xml") ||
    contentTypesXml.includes("template.main+xml")
  ) {
    return {
      valid: false,
      error:
        "Macro-enabled documents and templates aren't supported. Save it as a regular .docx.",
    }
  }

  if (
    !contentTypesXml.includes(
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"
    )
  ) {
    return {
      valid: false,
      error: "This document appears to be damaged and can't be read.",
    }
  }

  // Check for advanced elements in word/document.xml
  const documentXml = decoder.decode(unzipped[documentKey])
  const hasAdvancedElements =
    documentXml.includes("wp:anchor") ||
    documentXml.includes("c:chart") ||
    documentXml.includes("mc:AlternateContent")

  return {
    valid: true,
    file,
    buffer,
    hasAdvancedElements,
  }
}
