import {
  PageSizePreset,
  PageOrientation,
  ImageFitMode,
  PageMarginPreset,
  PAGE_SIZES_PT,
  MARGINS_PT,
  LIMITS,
} from "./image-to-pdf-config"

export interface PageLayoutSettings {
  pageSize: PageSizePreset
  orientation: PageOrientation
  imageFit: ImageFitMode
  margin: PageMarginPreset
}

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export interface PageLayoutResult {
  pageWidth: number
  pageHeight: number
  contentRect: Rect
  imageRect: Rect
  clipToContent: boolean
}

/**
 * Pure layout math shared by live preview and PDF creation engine.
 * Computes coordinates with Top-Left origin (x, y, width, height) in points.
 */
export function computePageLayout(
  imageWidthPx: number,
  imageHeightPx: number,
  settings: PageLayoutSettings
): PageLayoutResult {
  const m = MARGINS_PT[settings.margin].pt

  // Mode 1: Fit to Image
  if (settings.pageSize === "fit-to-image") {
    let imgW = imageWidthPx * LIMITS.PIXELS_TO_PT
    let imgH = imageHeightPx * LIMITS.PIXELS_TO_PT

    // Check 14400 pt maximum page side constraint
    const maxAllowedSide = LIMITS.MAX_PAGE_SIDE_PT - 2 * m
    if (imgW > maxAllowedSide || imgH > maxAllowedSide) {
      const scale = Math.min(maxAllowedSide / imgW, maxAllowedSide / imgH)
      imgW *= scale
      imgH *= scale
    }

    const pageWidth = imgW + 2 * m
    const pageHeight = imgH + 2 * m

    return {
      pageWidth,
      pageHeight,
      contentRect: { x: m, y: m, width: imgW, height: imgH },
      imageRect: { x: m, y: m, width: imgW, height: imgH },
      clipToContent: false,
    }
  }

  // Mode 2: Standard Page Size (A4 or Letter)
  const baseDim = PAGE_SIZES_PT[settings.pageSize]
  let pw: number = baseDim.width
  let ph: number = baseDim.height

  if (settings.orientation === "landscape") {
    pw = baseDim.height
    ph = baseDim.width
  }

  const contentW = Math.max(0, pw - 2 * m)
  const contentH = Math.max(0, ph - 2 * m)
  const contentRect: Rect = { x: m, y: m, width: contentW, height: contentH }

  if (contentW <= 0 || contentH <= 0 || imageWidthPx <= 0 || imageHeightPx <= 0) {
    return {
      pageWidth: pw,
      pageHeight: ph,
      contentRect,
      imageRect: { x: m, y: m, width: 0, height: 0 },
      clipToContent: false,
    }
  }

  let finalW = 0
  let finalH = 0
  let clipToContent = false

  if (settings.imageFit === "fit-to-page") {
    const s = Math.min(contentW / imageWidthPx, contentH / imageHeightPx)
    finalW = imageWidthPx * s
    finalH = imageHeightPx * s
    clipToContent = false
  } else if (settings.imageFit === "fill-page") {
    const s = Math.max(contentW / imageWidthPx, contentH / imageHeightPx)
    finalW = imageWidthPx * s
    finalH = imageHeightPx * s
    clipToContent = true
  } else {
    // "original" natural size (0.75 pt/px = 96 DPI)
    const nw = imageWidthPx * LIMITS.PIXELS_TO_PT
    const nh = imageHeightPx * LIMITS.PIXELS_TO_PT
    const s = Math.min(1, contentW / nw, contentH / nh)
    finalW = nw * s
    finalH = nh * s
    clipToContent = false
  }

  // Centre in content rect
  const ix = contentRect.x + (contentW - finalW) / 2
  const iy = contentRect.y + (contentH - finalH) / 2

  return {
    pageWidth: pw,
    pageHeight: ph,
    contentRect,
    imageRect: { x: ix, y: iy, width: finalW, height: finalH },
    clipToContent,
  }
}
