/**
 * Configuration and constants for PDF to Word conversion.
 */

export type ConversionMode = "standard" | "ocr"
export type LayoutPreference = "preserve" | "editable"
export type DocumentClassification = "text" | "scanned" | "mixed" | "empty"
export type PageClassification = "text" | "image" | "blank"

export const LIMITS = {
  MAX_FILE_BYTES: 100 * 1024 * 1024, // 100 MB
  MAX_PAGES_STANDARD: 500,
  MAX_PAGES_OCR: 50,
  MAX_CANVAS_PIXELS: 16_777_216, // 16.7 MP (iOS canvas limit)
  OCR_RENDER_SCALE: 2.5, // ~180 DPI
  THUMB_WIDTH: 160,
  TEXT_PAGE_MIN_CHARS: 30,
} as const

export const DEFAULTS = {
  mode: "standard" as ConversionMode,
  layout: "preserve" as LayoutPreference,
  outputFilename: "Converted-Document.docx",
  ocrLanguage: "eng",
} as const

export const COPY = {
  standardDesc: "For PDFs with selectable text. Fast and accurate.",
  ocrDesc: "For scanned or image-based PDFs. Reads text from page images; takes longer.",
  preserveDesc: "Keeps page size, line breaks, spacing and positions as close to the original as possible.",
  editableDesc: "Rebuilds clean paragraphs, headings and lists that are easy to edit.",
  reviewNote: "Complex layouts, tables, fonts, and scanned documents may require manual review after conversion.",
} as const
