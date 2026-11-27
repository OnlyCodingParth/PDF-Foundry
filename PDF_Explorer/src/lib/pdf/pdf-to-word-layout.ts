import { ExtractedPage, Line, Span } from "./pdf-to-word-extract"
import {
  DocxDocumentModel,
  DocxSection,
  DocxBlock,
  DocxParagraph,
  DocxSpan,
  DocxTable,
  DocxTableRow,
  DocxTableCell,
} from "./docx-writer"
import { LayoutPreference } from "./pdf-to-word-config"

/**
 * Builds the complete DocxDocumentModel from extracted pages according to the layout preference.
 */
export function buildDocumentModel(
  pages: ExtractedPage[],
  preference: LayoutPreference,
  documentTitle = "Converted-Document"
): DocxDocumentModel {
  if (preference === "preserve") {
    return buildPreserveLayoutModel(pages, documentTitle)
  }
  return buildEditableTextModel(pages, documentTitle)
}

// ============================================================================
// STRATEGY 1: PRESERVE ORIGINAL LAYOUT
// ============================================================================

function buildPreserveLayoutModel(
  pages: ExtractedPage[],
  documentTitle: string
): DocxDocumentModel {
  const sections: DocxSection[] = []

  for (const page of pages) {
    const isLandscape = page.widthPt > page.heightPt
    const pwPt = isLandscape ? Math.max(page.widthPt, page.heightPt) : page.widthPt
    const phPt = isLandscape ? Math.min(page.widthPt, page.heightPt) : page.heightPt

    const pageWidthTwips = pwPt * 20
    const pageHeightTwips = phPt * 20

    // Compute text bounding box to calculate margins
    let minX = page.widthPt
    let minY = page.heightPt
    let maxX = 0
    let maxY = 0

    for (const l of page.lines) {
      minX = Math.min(minX, l.x)
      minY = Math.min(minY, l.y)
      maxX = Math.max(maxX, l.x + l.width)
      maxY = Math.max(maxY, l.y + l.height)
    }

    // Default 1-inch (1440 twips = 72 pt) if empty page
    let leftMarginPt = page.lines.length > 0 ? minX : 72
    let topMarginPt = page.lines.length > 0 ? minY : 72
    let rightMarginPt = page.lines.length > 0 ? page.widthPt - maxX : 72
    let bottomMarginPt = page.lines.length > 0 ? page.heightPt - maxY : 72

    // Clamp margins to 0.25 - 1.0 inch (18 - 72 pt, i.e. 360 - 1440 twips)
    leftMarginPt = Math.max(18, Math.min(72, leftMarginPt))
    topMarginPt = Math.max(18, Math.min(72, topMarginPt))
    rightMarginPt = Math.max(18, Math.min(72, rightMarginPt))
    bottomMarginPt = Math.max(18, Math.min(72, bottomMarginPt))

    const contentWidthPt = Math.max(36, page.widthPt - leftMarginPt - rightMarginPt)
    const contentCenterPt = leftMarginPt + contentWidthPt / 2

    // Group lines into tables or paragraphs
    const blocks: DocxBlock[] = []
    let i = 0

    while (i < page.lines.length) {
      // Check if consecutive lines form a table (3+ lines with 2+ matching column splits)
      const tableCheck = detectTableAt(page.lines, i)
      if (tableCheck) {
        blocks.push({ type: "table", table: tableCheck.table })
        i += tableCheck.consumedLines
        continue
      }

      const line = page.lines[i]
      const prevLine = i > 0 ? page.lines[i - 1] : null

      // Vertical gap before this line
      let gapPt = 0
      if (prevLine) {
        gapPt = Math.max(0, line.y - (prevLine.y + prevLine.height))
      }

      // Indent relative to left margin
      const leftIndentPt = Math.max(0, line.x - leftMarginPt)

      // Alignment detection
      let alignment: "left" | "center" | "right" = "left"
      const lineCenterPt = line.x + line.width / 2
      const lineRightPt = line.x + line.width
      const isNarrow = line.width < 0.8 * contentWidthPt
      const isCentered = isNarrow && Math.abs(lineCenterPt - contentCenterPt) < 0.02 * contentWidthPt
      const isRightAligned =
        Math.abs(lineRightPt - (page.widthPt - rightMarginPt)) < 0.02 * contentWidthPt &&
        line.x > contentCenterPt

      if (isCentered) {
        alignment = "center"
      } else if (isRightAligned) {
        alignment = "right"
      }

      // Check for internal tabs (column gaps > 2 * font size)
      const spans: DocxSpan[] = []
      const tabStopsTwips: number[] = []

      for (let sIdx = 0; sIdx < line.spans.length; sIdx++) {
        const span = line.spans[sIdx]
        let hasTab = false

        if (sIdx > 0) {
          const prevSpan = line.spans[sIdx - 1]
          const prevSpanEnd = prevSpan.x + prevSpan.width
          const horizontalGap = span.x - prevSpanEnd

          if (horizontalGap > 2 * line.fontSize) {
            hasTab = true
            const stopTwips = Math.max(0, span.x - leftMarginPt) * 20
            tabStopsTwips.push(stopTwips)
          }
        }

        spans.push({
          text: span.text,
          bold: span.bold,
          italic: span.italic,
          fontFamily: span.fontFamily,
          fontSizePt: span.fontSize,
          hasTab,
        })
      }

      const p: DocxParagraph = {
        spans,
        alignment,
        leftIndentTwips: alignment === "left" ? leftIndentPt * 20 : undefined,
        spaceBeforeTwips: Math.min(720, gapPt * 20), // Cap gap to avoid excessive gaps
        spaceAfterTwips: 0,
        lineSpacingTwips: Math.round(line.fontSize * 1.15 * 20),
        tabStopsTwips: tabStopsTwips.length > 0 ? tabStopsTwips : undefined,
      }

      blocks.push({ type: "paragraph", paragraph: p })
      i++
    }

    if (blocks.length === 0) {
      blocks.push({ type: "paragraph", paragraph: { spans: [{ text: "" }] } })
    }

    sections.push({
      blocks,
      pageWidthTwips,
      pageHeightTwips,
      isLandscape,
      marginTopTwips: topMarginPt * 20,
      marginBottomTwips: bottomMarginPt * 20,
      marginLeftTwips: leftMarginPt * 20,
      marginRightTwips: rightMarginPt * 20,
    })
  }

  return {
    title: documentTitle,
    sections,
  }
}

/**
 * Detects if 3+ lines start at the same column positions, indicating a simple table.
 */
function detectTableAt(
  lines: Line[],
  startIndex: number
): { table: DocxTable; consumedLines: number } | null {
  if (startIndex + 2 >= lines.length) return null

  // Check lines from startIndex to see if they split into >= 2 columns
  const firstLine = lines[startIndex]
  if (firstLine.spans.length < 2) return null

  const colPositions = firstLine.spans.map((s) => s.x)
  let count = 0

  for (let idx = startIndex; idx < lines.length; idx++) {
    const l = lines[idx]
    if (l.spans.length !== colPositions.length) break

    let matches = true
    for (let c = 0; c < colPositions.length; c++) {
      if (Math.abs(l.spans[c].x - colPositions[c]) > l.fontSize) {
        matches = false
        break
      }
    }
    if (!matches) break
    count++
  }

  if (count < 3) return null

  // Build real DocxTable
  const rows: DocxTableRow[] = []
  const colWidthsTwips: number[] = []

  for (let c = 0; c < colPositions.length; c++) {
    const nextX = c + 1 < colPositions.length ? colPositions[c + 1] : firstLine.x + firstLine.width
    const wPt = Math.max(36, nextX - colPositions[c])
    colWidthsTwips.push(wPt * 20)
  }

  for (let r = 0; r < count; r++) {
    const line = lines[startIndex + r]
    const cells: DocxTableCell[] = []

    for (let c = 0; c < line.spans.length; c++) {
      const span = line.spans[c]
      cells.push({
        widthTwips: colWidthsTwips[c] || 2000,
        paragraphs: [
          {
            spans: [
              {
                text: span.text,
                bold: span.bold,
                italic: span.italic,
                fontFamily: span.fontFamily,
                fontSizePt: span.fontSize,
              },
            ],
            spaceBeforeTwips: 40,
            spaceAfterTwips: 40,
          },
        ],
      })
    }
    rows.push({ cells })
  }

  return {
    table: { rows },
    consumedLines: count,
  }
}

// ============================================================================
// STRATEGY 2: PRIORITIZE EDITABLE TEXT
// ============================================================================

function buildEditableTextModel(
  pages: ExtractedPage[],
  documentTitle: string
): DocxDocumentModel {
  // 1. Choose continuous page size (A4 or Letter, whichever closer to page 1)
  const firstPage = pages[0]
  const a4Dist = Math.abs((firstPage?.widthPt || 595.28) - 595.28)
  const letterDist = Math.abs((firstPage?.widthPt || 595.28) - 612.0)
  const isLetter = letterDist < a4Dist

  const pageWidthTwips = isLetter ? 12240 : 11906
  const pageHeightTwips = isLetter ? 15840 : 16838

  // 2. Gather all spans across all pages to calculate weighted median body font size & majority font family
  const fontCountMap = new Map<number, number>()
  const familyCountMap = new Map<string, number>()
  let totalChars = 0

  for (const page of pages) {
    for (const l of page.lines) {
      for (const s of l.spans) {
        const count = s.text.length
        totalChars += count
        const roundedSz = Math.round(s.fontSize * 2) / 2
        fontCountMap.set(roundedSz, (fontCountMap.get(roundedSz) || 0) + count)
        familyCountMap.set(s.fontFamily, (familyCountMap.get(s.fontFamily) || 0) + count)
      }
    }
  }

  // Find median font size
  let bodyFontSizePt = 11
  let runningCount = 0
  const sortedSizes = Array.from(fontCountMap.entries()).sort((a, b) => a[0] - b[0])
  for (const [sz, cnt] of sortedSizes) {
    runningCount += cnt
    if (runningCount >= totalChars / 2) {
      bodyFontSizePt = sz
      break
    }
  }

  // Find majority font family
  let majorityFamily = "Calibri"
  let maxFamilyCnt = 0
  for (const [fam, cnt] of familyCountMap.entries()) {
    if (cnt > maxFamilyCnt) {
      maxFamilyCnt = cnt
      majorityFamily = fam
    }
  }

  // 3. Detect repeated running headers & footers
  const headerFooterLines = findRunningHeaderFooterLines(pages)

  // 4. Flatten all valid lines across pages
  const validLines: Array<Line & { pageNum: number }> = []
  for (const page of pages) {
    for (const l of page.lines) {
      if (headerFooterLines.has(l)) continue

      // Filter out isolated page numbers in top/bottom 8% of page
      const inTopBottomMargin =
        l.y < page.heightPt * 0.08 || l.y > page.heightPt * 0.92
      const isPageNumber = /^(Page\s+)?\d+(\s+of\s+\d+)?$/i.test(l.spans.map((s) => s.text).join("").trim())
      if (inTopBottomMargin && isPageNumber) {
        continue
      }

      validLines.push({ ...l, pageNum: page.pageNumber })
    }
  }

  // 5. Build distinct heading size tiers
  const headingTiers = findHeadingTiers(validLines, bodyFontSizePt)

  // 6. Reflow lines into clean paragraphs
  const blocks: DocxBlock[] = []
  let currentParaSpans: DocxSpan[] = []
  let currentStyleId: "Normal" | "Heading1" | "Heading2" | "Heading3" | "ListParagraph" = "Normal"
  let currentLine: Line | null = null

  const flushParagraph = () => {
    if (currentParaSpans.length === 0) return
    blocks.push({
      type: "paragraph",
      paragraph: {
        spans: currentParaSpans,
        styleId: currentStyleId,
        spaceBeforeTwips: currentStyleId.startsWith("Heading") ? 200 : 0,
        spaceAfterTwips: currentStyleId.startsWith("Heading") ? 80 : 120,
      },
    })
    currentParaSpans = []
    currentStyleId = "Normal"
  }

  for (let i = 0; i < validLines.length; i++) {
    const line = validLines[i]
    const lineText = line.spans.map((s) => s.text).join("").trim()

    if (!lineText) continue

    // A. Check if line is a Heading
    const headingLevel = headingTiers.get(Math.round(line.fontSize * 2) / 2)
    if (headingLevel && lineText.length <= 120) {
      flushParagraph()
      blocks.push({
        type: "paragraph",
        paragraph: {
          spans: line.spans.map((s) => ({
            text: s.text,
            bold: true,
            italic: s.italic,
            fontFamily: s.fontFamily || majorityFamily,
            fontSizePt: s.fontSize,
          })),
          styleId: headingLevel,
          spaceBeforeTwips: headingLevel === "Heading1" ? 240 : 180,
          spaceAfterTwips: 80,
        },
      })
      currentLine = null
      continue
    }

    // B. Check if line is a List Item
    const isList = /^[•●▪–*]|\d+[\.)]\s+|[a-zA-Z][\.)]\s+/.test(lineText)
    if (isList) {
      flushParagraph()
      blocks.push({
        type: "paragraph",
        paragraph: {
          spans: line.spans.map((s) => ({
            text: s.text,
            bold: s.bold,
            italic: s.italic,
            fontFamily: s.fontFamily || majorityFamily,
            fontSizePt: s.fontSize,
          })),
          styleId: "ListParagraph",
          hangingIndentTwips: 360,
          leftIndentTwips: 720,
          spaceBeforeTwips: 0,
          spaceAfterTwips: 60,
        },
      })
      currentLine = null
      continue
    }

    // C. Paragraph Reflow: merge lines if same size and vertical gap <= 1.5 * line height
    const canMerge =
      currentLine !== null &&
      Math.abs(currentLine.fontSize - line.fontSize) < 0.5 &&
      line.pageNum === (currentLine as any).pageNum &&
      line.y - (currentLine.y + currentLine.height) <= 1.5 * currentLine.height &&
      Math.abs(line.x - currentLine.x) <= 1.2 * line.fontSize

    if (!canMerge) {
      flushParagraph()
    }

    // Handle de-hyphenation across line break
    if (currentParaSpans.length > 0) {
      const lastSpan = currentParaSpans[currentParaSpans.length - 1]
      if (lastSpan.text.endsWith("-")) {
        const firstLineSpan = line.spans[0]
        // If followed by lowercase word, remove trailing hyphen
        if (firstLineSpan && /^[a-z]/.test(firstLineSpan.text.trim())) {
          lastSpan.text = lastSpan.text.slice(0, -1)
        } else {
          lastSpan.text += " "
        }
      } else if (!lastSpan.text.endsWith(" ")) {
        lastSpan.text += " "
      }
    }

    for (const span of line.spans) {
      currentParaSpans.push({
        text: span.text,
        bold: span.bold,
        italic: span.italic,
        fontFamily: span.fontFamily || majorityFamily,
        fontSizePt: span.fontSize,
      })
    }

    currentLine = line
  }

  flushParagraph()

  if (blocks.length === 0) {
    blocks.push({ type: "paragraph", paragraph: { spans: [{ text: "" }] } })
  }

  return {
    title: documentTitle,
    sections: [
      {
        blocks,
        pageWidthTwips,
        pageHeightTwips,
        isLandscape: false,
        marginTopTwips: 1440, // 1 inch
        marginBottomTwips: 1440,
        marginLeftTwips: 1440,
        marginRightTwips: 1440,
      },
    ],
  }
}

/**
 * Identifies lines repeated at identical header/footer positions across >50% of pages.
 */
function findRunningHeaderFooterLines(pages: ExtractedPage[]): Set<Line> {
  const result = new Set<Line>()
  if (pages.length < 3) return result

  const positionMap = new Map<string, { count: number; lines: Line[] }>()

  for (const page of pages) {
    for (const l of page.lines) {
      const inMargin = l.y < page.heightPt * 0.08 || l.y > page.heightPt * 0.92
      if (!inMargin) continue

      const text = l.spans.map((s) => s.text).join("").trim()
      if (!text || text.length > 60) continue

      const yKey = Math.round(l.y / 10) * 10
      const key = `${yKey}:${text}`

      const entry = positionMap.get(key) || { count: 0, lines: [] }
      entry.count++
      entry.lines.push(l)
      positionMap.set(key, entry)
    }
  }

  for (const entry of positionMap.values()) {
    if (entry.count > pages.length * 0.5) {
      for (const l of entry.lines) {
        result.add(l)
      }
    }
  }

  return result
}

/**
 * Ranks font sizes >= 1.2 * bodyFontSize into Heading1, Heading2, Heading3.
 */
function findHeadingTiers(
  lines: Line[],
  bodyFontSize: number
): Map<number, "Heading1" | "Heading2" | "Heading3"> {
  const headingSizes = new Set<number>()

  for (const l of lines) {
    if (l.fontSize >= 1.2 * bodyFontSize) {
      headingSizes.add(Math.round(l.fontSize * 2) / 2)
    }
  }

  const sorted = Array.from(headingSizes).sort((a, b) => b - a)
  const map = new Map<number, "Heading1" | "Heading2" | "Heading3">()

  if (sorted[0]) map.set(sorted[0], "Heading1")
  if (sorted[1]) map.set(sorted[1], "Heading2")
  if (sorted[2]) map.set(sorted[2], "Heading3")

  return map
}
