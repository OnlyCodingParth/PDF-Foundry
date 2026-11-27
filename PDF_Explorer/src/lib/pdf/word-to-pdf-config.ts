/**
 * Word to PDF Configuration Constants, Presets, and Limits
 */

export const MAX_FILE_BYTES = 50 * 1024 * 1024 // 50 MB
export const MAX_PAGES = 200
export const MAX_CANVAS_PIXELS = 16_777_216 // 4096 x 4096 safety threshold
export const THUMB_SCALE = 0.25

export type PageSizeOption = "original" | "a4" | "letter"
export type PageOrientationOption = "auto" | "portrait" | "landscape"
export type QualityOption = "standard" | "high" | "best"

export interface PageDimensionsPt {
  width: number
  height: number
}

// 1 point = 1/72 inch. CSS px = pt * (96/72) = pt * 4/3
export const PAGE_SIZES_PT: Record<"a4" | "letter", PageDimensionsPt> = {
  a4: {
    width: 595.28,
    height: 841.89,
  },
  letter: {
    width: 612,
    height: 792,
  },
}

export interface QualityPreset {
  scale: number
  approxDpi: number
  format: "image/jpeg" | "image/png"
  quality?: number
}

export const QUALITY_PRESETS: Record<QualityOption, QualityPreset> = {
  standard: {
    scale: 1.5,
    approxDpi: 144,
    format: "image/jpeg",
    quality: 0.82,
  },
  high: {
    scale: 2.0,
    approxDpi: 192,
    format: "image/jpeg",
    quality: 0.92,
  },
  best: {
    scale: 3.0,
    approxDpi: 288,
    format: "image/png",
  },
}

export const DEFAULT_PAGE_SIZE: PageSizeOption = "original"
export const DEFAULT_ORIENTATION: PageOrientationOption = "auto"
export const DEFAULT_QUALITY: QualityOption = "high"
