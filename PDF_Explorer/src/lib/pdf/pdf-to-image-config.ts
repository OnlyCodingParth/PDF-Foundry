/**
 * PDF to Image configuration presets, MIME types, and limits
 */

export type ImageFormat = "jpg" | "png"
export type ImageQuality = "standard" | "high" | "best"
export type ImageDpi = 72 | 150 | 300

export const FORMAT_INFO = {
  jpg: {
    mime: "image/jpeg",
    ext: "jpg",
    label: "JPG",
    desc: "Smaller files, best for photos and general use.",
  },
  png: {
    mime: "image/png",
    ext: "png",
    label: "PNG",
    desc: "Lossless, best for text, line art and sharp graphics.",
  },
} as const

export const QUALITY_PRESETS: Record<ImageQuality, { value: number; label: string; desc: string }> = {
  standard: {
    value: 0.70,
    label: "Standard",
    desc: "Standard quality, smaller file size",
  },
  high: {
    value: 0.85,
    label: "High",
    desc: "Balanced quality and file size (recommended)",
  },
  best: {
    value: 0.95,
    label: "Best",
    desc: "Maximum quality, larger file size",
  },
}

export const DPI_PRESETS: Record<ImageDpi, { dpi: number; label: string; desc: string }> = {
  72: {
    dpi: 72,
    label: "72 DPI",
    desc: "Screen and web",
  },
  150: {
    dpi: 150,
    label: "150 DPI",
    desc: "Everyday use (recommended)",
  },
  300: {
    dpi: 300,
    label: "300 DPI",
    desc: "Print quality",
  },
}

// Limits from Section 8.1
export const MAX_FILE_BYTES = 100 * 1024 * 1024 // 100 MB
export const MAX_FILE_SIZE_MB = 100
export const MAX_PAGES_PER_FILE = 1000
export const MAX_PAGES_PER_RUN = 200
export const MAX_OUTPUT_BYTES = 250 * 1024 * 1024 // 250 MB cumulative
export const MAX_CANVAS_PIXELS = 16777216 // 16 MP (iOS Safari limit)
export const MAX_CANVAS_SIDE = 8192
export const PREVIEW_WIDTH = 240
export const THUMB_CONCURRENCY = 3
