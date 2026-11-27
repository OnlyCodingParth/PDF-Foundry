/**
 * PDF Text Layer Extraction to Neutral Line Model
 */

export interface Span {
  text: string
  x: number
  width: number
  fontSize: number
  bold: boolean
  italic: boolean
  fontFamily: string
}

export interface Line {
  x: number
  y: number // top-left origin (in points)
  width: number
  height: number
  fontSize: number
  spans: Span[]
}

export interface ExtractedPage {
  pageNumber: number
  widthPt: number
  heightPt: number
  lines: Line[]
}

/**
 * Maps a PDF font name to a clean, standard Word font family and detects bold/italic styling.
 */
export function mapFontInfo(rawFontName: string): {
  fontFamily: string
  bold: boolean
  italic: boolean
} {
  // Strip 6-char uppercase subset prefix if present, e.g. "ABCDEF+Arial-BoldMT" -> "Arial-BoldMT"
  let cleanName = rawFontName.replace(/^[A-Z]{6}\+/, "")

  const bold = /Bold|Black|Heavy|Semibold/i.test(cleanName)
  const italic = /Italic|Oblique/i.test(cleanName)

  let fontFamily = "Calibri"
  if (/Times|Serif/i.test(cleanName)) {
    fontFamily = "Times New Roman"
  } else if (/Helvetica|Arial|Sans/i.test(cleanName)) {
    fontFamily = "Arial"
  } else if (/Courier|Mono/i.test(cleanName)) {
    fontFamily = "Courier New"
  } else if (/^[A-Za-z0-9\s_-]+$/.test(cleanName) && cleanName.length < 32) {
    // Strip style suffixes from family name for cleaner Word rendering
    const baseFamily = cleanName.replace(/[-_](Bold|Italic|Regular|Medium|Light|Black|Oblique).*/i, "").trim()
    fontFamily = baseFamily || "Calibri"
  }

  return { fontFamily, bold, italic }
}

/**
 * Extracts the selectable text layer from a pdf.js page into a structured Line model.
 */
export async function extractTextFromPdfPage(
  page: any,
  pageNumber: number
): Promise<ExtractedPage> {
  const viewport = page.getViewport({ scale: 1 })
  const widthPt = viewport.width
  const heightPt = viewport.height

  const textContent = await page.getTextContent()
  let commonObjs = page.commonObjs

  // If commonObjs has not loaded font info yet, getOperatorList triggers it
  try {
    await page.getOperatorList()
    commonObjs = page.commonObjs
  } catch {
    // ignore
  }

  interface RawItem {
    str: string
    x: number
    y: number // top-left y in points
    width: number
    height: number
    fontSize: number
    hasEOL: boolean
    bold: boolean
    italic: boolean
    fontFamily: string
  }

  const rawItems: RawItem[] = []

  for (const item of textContent.items) {
    if (!("str" in item) || typeof item.str !== "string" || item.str.length === 0) {
      continue
    }

    const t = item.transform
    // Calculate font size from affine transform matrix [a, b, c, d, tx, ty]
    const fontSize = Math.max(1, Math.hypot(t[2], t[3]))

    // Convert from PDF coordinate system (bottom-left origin) to top-left origin
    // item.transform [4] is tx, [5] is ty
    const x = t[4]
    const y = heightPt - t[5] - fontSize
    const width = item.width || item.str.length * fontSize * 0.5
    const height = item.height || fontSize

    // Lookup font metadata from commonObjs
    let fontName = item.fontName || ""
    if (commonObjs && typeof commonObjs.has === "function" && commonObjs.has(item.fontName)) {
      try {
        const fontObj = commonObjs.get(item.fontName)
        if (fontObj && fontObj.name) {
          fontName = fontObj.name
        }
      } catch {
        // fallback to item.fontName
      }
    }

    const fontInfo = mapFontInfo(fontName)

    rawItems.push({
      str: item.str,
      x,
      y,
      width,
      height,
      fontSize,
      hasEOL: Boolean(item.hasEOL),
      bold: fontInfo.bold,
      italic: fontInfo.italic,
      fontFamily: fontInfo.fontFamily,
    })
  }

  // Sort items top-to-bottom, then left-to-right
  rawItems.sort((a, b) => {
    if (Math.abs(a.y - b.y) > 3) {
      return a.y - b.y
    }
    return a.x - b.x
  })

  // Group raw items into lines
  const lines: Line[] = []
  let currentLineItems: RawItem[] = []
  let currentBaselineY = 0

  for (const item of rawItems) {
    if (currentLineItems.length === 0) {
      currentLineItems.push(item)
      currentBaselineY = item.y
      continue
    }

    const avgFontSize =
      currentLineItems.reduce((acc, it) => acc + it.fontSize, 0) / currentLineItems.length
    const baselineDiff = Math.abs(item.y - currentBaselineY)

    if (baselineDiff < 0.5 * avgFontSize) {
      currentLineItems.push(item)
    } else {
      // Finalize current line
      lines.push(buildLine(currentLineItems))
      currentLineItems = [item]
      currentBaselineY = item.y
    }
  }

  if (currentLineItems.length > 0) {
    lines.push(buildLine(currentLineItems))
  }

  return {
    pageNumber,
    widthPt,
    heightPt,
    lines,
  }
}

/**
 * Helper to build a Line and insert spaces where gaps exist.
 */
function buildLine(items: Array<{
  str: string
  x: number
  y: number
  width: number
  height: number
  fontSize: number
  bold: boolean
  italic: boolean
  fontFamily: string
}>): Line {
  items.sort((a, b) => a.x - b.x)

  const spans: Span[] = []
  let minX = items[0].x
  let minY = items[0].y
  let maxFontSize = 0

  for (let i = 0; i < items.length; i++) {
    const it = items[i]
    minX = Math.min(minX, it.x)
    minY = Math.min(minY, it.y)
    maxFontSize = Math.max(maxFontSize, it.fontSize)

    let textToAdd = it.str

    // If there's a horizontal gap before this item, add space if needed
    if (i > 0) {
      const prev = items[i - 1]
      const prevEnd = prev.x + prev.width
      const gap = it.x - prevEnd
      const threshold = 0.2 * it.fontSize

      if (gap > threshold && !prev.str.endsWith(" ") && !textToAdd.startsWith(" ")) {
        textToAdd = " " + textToAdd
      }
    }

    // Merge into previous span if same styling
    if (
      spans.length > 0 &&
      spans[spans.length - 1].bold === it.bold &&
      spans[spans.length - 1].italic === it.italic &&
      spans[spans.length - 1].fontFamily === it.fontFamily &&
      Math.abs(spans[spans.length - 1].fontSize - it.fontSize) < 0.5
    ) {
      spans[spans.length - 1].text += textToAdd
      spans[spans.length - 1].width += it.width
    } else {
      spans.push({
        text: textToAdd,
        x: it.x,
        width: it.width,
        fontSize: it.fontSize,
        bold: it.bold,
        italic: it.italic,
        fontFamily: it.fontFamily,
      })
    }
  }

  const lastItem = items[items.length - 1]
  const totalWidth = lastItem.x + lastItem.width - minX

  return {
    x: minX,
    y: minY,
    width: totalWidth,
    height: maxFontSize * 1.2,
    fontSize: maxFontSize,
    spans,
  }
}
