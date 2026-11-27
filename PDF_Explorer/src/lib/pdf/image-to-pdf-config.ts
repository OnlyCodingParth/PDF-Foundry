/**
 * Image to PDF Configuration and Presets
 */

export type PageSizePreset = "a4" | "letter" | "fit-to-image"
export type PageOrientation = "portrait" | "landscape"
export type ImageFitMode = "fit-to-page" | "fill-page" | "original"
export type PageMarginPreset = "none" | "small" | "large"

export const PAGE_SIZES_PT = {
  a4: {
    width: 595.28,
    height: 841.89,
    label: "A4",
    desc: "Standard 210 × 297 mm",
  },
  letter: {
    width: 612.0,
    height: 792.0,
    label: "Letter",
    desc: "US Letter 8.5 × 11 in",
  },
  "fit-to-image": {
    width: 0,
    height: 0,
    label: "Fit to Image",
    desc: "Page sized to match image",
  },
} as const

export const MARGINS_PT: Record<PageMarginPreset, { pt: number; label: string }> = {
  none: { pt: 0, label: "No Margins" },
  small: { pt: 18, label: "Small" },
  large: { pt: 54, label: "Large" },
}

export const LIMITS = {
  MAX_IMAGES: 50,
  MAX_IMAGE_BYTES: 25 * 1024 * 1024, // 25 MB per image
  MAX_TOTAL_BYTES: 200 * 1024 * 1024, // 200 MB total
  MAX_IMAGE_PIXELS: 64_000_000, // 64 MP
  MAX_CANVAS_PIXELS: 16_777_216, // 16.7 MP (iOS canvas limit)
  THUMB_MAX_SIDE: 360,
  PIXELS_TO_PT: 0.75, // 96 DPI factor
  MAX_PAGE_SIDE_PT: 14400,
} as const

export const DEFAULTS = {
  pageSize: "a4" as PageSizePreset,
  orientation: "portrait" as PageOrientation,
  imageFit: "fit-to-page" as ImageFitMode,
  margin: "small" as PageMarginPreset,
  outputFileName: "Images-Collection.pdf",
} as const
