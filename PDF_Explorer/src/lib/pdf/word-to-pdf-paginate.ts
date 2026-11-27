import {
  PageSizeOption,
  PageOrientationOption,
  PAGE_SIZES_PT,
} from "./word-to-pdf-config"

export interface PaginatedPage {
  element: HTMLElement
  widthPt: number
  heightPt: number
  isOversized?: boolean
}

export interface PaginationResult {
  pages: PaginatedPage[]
  warnings: string[]
}

// Convert pt to CSS px (96 DPI / 72 pt = 4/3)
export function ptToPx(pt: number): number {
  return (pt * 4) / 3
}

// Convert CSS px to pt
export function pxToPt(px: number): number {
  return (px * 3) / 4
}

export function paginateDocument(
  mountContainer: HTMLElement,
  pageSize: PageSizeOption,
  orientation: PageOrientationOption
): PaginationResult {
  const pages: PaginatedPage[] = []
  const warnings: string[] = []

  // Find all rendered sections in docx-preview mount
  const sections = Array.from(
    mountContainer.querySelectorAll("section.docx, section")
  ) as HTMLElement[]

  if (sections.length === 0) {
    // If no explicit section, treat mountContainer as single section
    const fallbackSection = document.createElement("section")
    fallbackSection.className = "docx"
    while (mountContainer.firstChild) {
      fallbackSection.appendChild(mountContainer.firstChild)
    }
    mountContainer.appendChild(fallbackSection)
    sections.push(fallbackSection)
  }

  for (const section of sections) {
    // 1. Determine base dimensions in points
    let widthPt = 595.28 // default A4
    let heightPt = 841.89

    // Check section computed / style dimensions
    const computed = section.ownerDocument.defaultView?.getComputedStyle(section)
    const rawWidthPx = parseFloat(section.style.width || computed?.width || "794")
    const rawHeightPx = parseFloat(section.style.minHeight || section.style.height || computed?.minHeight || "1123")

    if (pageSize === "a4") {
      widthPt = PAGE_SIZES_PT.a4.width
      heightPt = PAGE_SIZES_PT.a4.height
    } else if (pageSize === "letter") {
      widthPt = PAGE_SIZES_PT.letter.width
      heightPt = PAGE_SIZES_PT.letter.height
    } else {
      // "original"
      if (!isNaN(rawWidthPx) && rawWidthPx > 0) widthPt = pxToPt(rawWidthPx)
      if (!isNaN(rawHeightPx) && rawHeightPx > 0) heightPt = pxToPt(rawHeightPx)
    }

    // 2. Apply orientation
    const isOriginalLandscape = widthPt > heightPt

    if (orientation === "portrait") {
      if (widthPt > heightPt) {
        const tmp = widthPt
        widthPt = heightPt
        heightPt = tmp
      }
    } else if (orientation === "landscape") {
      if (widthPt < heightPt) {
        const tmp = widthPt
        widthPt = heightPt
        heightPt = tmp
      }
    } else {
      // "auto"
      if (pageSize !== "original" && isOriginalLandscape && widthPt < heightPt) {
        const tmp = widthPt
        widthPt = heightPt
        heightPt = tmp
      }
    }

    const widthPx = ptToPx(widthPt)
    const heightPx = ptToPx(heightPt)

    // Apply fixed geometry to section
    section.style.width = `${widthPx}px`
    section.style.minHeight = `${heightPx}px`
    section.style.boxSizing = "border-box"

    // 3. Paginate contents inside this section
    const paginatedForSection = paginateSingleSection(
      section,
      widthPt,
      heightPt,
      widthPx,
      heightPx,
      warnings
    )

    pages.push(...paginatedForSection)
  }

  return { pages, warnings }
}

function paginateSingleSection(
  section: HTMLElement,
  widthPt: number,
  heightPt: number,
  widthPx: number,
  heightPx: number,
  warnings: string[]
): PaginatedPage[] {
  const resultPages: PaginatedPage[] = []

  // docx-preview structures sections with <article> or direct block children
  let contentContainer = section.querySelector("article") as HTMLElement | null
  if (!contentContainer) {
    // If no <article>, wrap direct non-header/footer children in an article
    contentContainer = section.ownerDocument.createElement("article")
    const children = Array.from(section.childNodes)
    for (const child of children) {
      const isHeader = child.nodeName.toLowerCase() === "header" || (child as HTMLElement).classList?.contains("docx-header")
      const isFooter = child.nodeName.toLowerCase() === "footer" || (child as HTMLElement).classList?.contains("docx-footer")
      if (!isHeader && !isFooter) {
        contentContainer.appendChild(child)
      }
    }
    const footer = section.querySelector("footer, .docx-footer")
    if (footer) {
      section.insertBefore(contentContainer, footer)
    } else {
      section.appendChild(contentContainer)
    }
  }

  let currentSection = section
  let currentArticle = contentContainer

  while (currentArticle && currentArticle.children.length > 0) {
    // Measure header and footer
    const header = currentSection.querySelector("header, .docx-header") as HTMLElement | null
    const footer = currentSection.querySelector("footer, .docx-footer") as HTMLElement | null
    const computedSec = currentSection.ownerDocument.defaultView?.getComputedStyle(currentSection)
    const padTop = parseFloat(computedSec?.paddingTop || "0")
    const padBottom = parseFloat(computedSec?.paddingBottom || "0")
    const headerHeight = header ? header.offsetHeight : 0
    const footerHeight = footer ? footer.offsetHeight : 0

    const availableHeightPx = heightPx - padTop - padBottom - headerHeight - footerHeight
    const targetUsableHeight = Math.max(availableHeightPx, 200)

    // Walk children of currentArticle
    const children = Array.from(currentArticle.children) as HTMLElement[]
    let accumulatedHeight = 0
    let splitIndex = -1
    let splitTableResult: { keptTable: HTMLElement; overflowTable: HTMLElement } | null = null
    let isOversized = false

    for (let i = 0; i < children.length; i++) {
      const child = children[i]
      const childHeight = child.offsetHeight
      const childMargin = parseFloat(
        currentSection.ownerDocument.defaultView?.getComputedStyle(child).marginBottom || "0"
      )
      const totalChildHeight = childHeight + childMargin

      if (accumulatedHeight + totalChildHeight <= targetUsableHeight) {
        accumulatedHeight += totalChildHeight
      } else {
        // Child overflows.
        if (i === 0) {
          // Even the very first child overflows the available height
          if (child.tagName.toLowerCase() === "table") {
            const tableSplit = attemptTableSplit(child as HTMLTableElement, targetUsableHeight)
            if (tableSplit) {
              splitTableResult = tableSplit
              splitIndex = i
              break
            }
          }
          // Single oversized block
          accumulatedHeight += totalChildHeight
          isOversized = true
          splitIndex = 1 // Take this single oversized block, split after it
          warnings.push("A document element is taller than a page and will be fitted across pages.")
          break
        } else {
          // Check if table can be split
          if (child.tagName.toLowerCase() === "table") {
            const remaining = targetUsableHeight - accumulatedHeight
            if (remaining > 60) {
              const tableSplit = attemptTableSplit(child as HTMLTableElement, remaining)
              if (tableSplit) {
                splitTableResult = tableSplit
                splitIndex = i
                break
              }
            }
          }
          splitIndex = i
          break
        }
      }
    }

    if (splitIndex === -1 || splitIndex >= children.length) {
      // All remaining children fit on current page!
      currentSection.style.height = `${heightPx}px`
      currentSection.style.overflow = "hidden"
      resultPages.push({
        element: currentSection,
        widthPt,
        heightPt,
        isOversized,
      })
      break
    }

    // Split needed: Create next page section
    const nextSection = currentSection.cloneNode(false) as HTMLElement
    nextSection.style.width = `${widthPx}px`
    nextSection.style.height = `${heightPx}px`
    nextSection.style.minHeight = `${heightPx}px`
    nextSection.style.overflow = "hidden"
    nextSection.style.boxSizing = "border-box"

    // Clone header if present
    if (header) {
      nextSection.appendChild(header.cloneNode(true))
    }

    // Create next page article
    const nextArticle = currentArticle.cloneNode(false) as HTMLElement
    nextSection.appendChild(nextArticle)

    // Clone footer if present
    if (footer) {
      nextSection.appendChild(footer.cloneNode(true))
    }

    // Insert nextSection right after currentSection in the document
    currentSection.parentNode?.insertBefore(nextSection, currentSection.nextSibling)

    // Handle split table if applicable
    if (splitTableResult) {
      currentArticle.replaceChild(splitTableResult.keptTable, children[splitIndex])
      nextArticle.appendChild(splitTableResult.overflowTable)
      // Move all children after splitIndex to nextArticle
      for (let j = splitIndex + 1; j < children.length; j++) {
        nextArticle.appendChild(children[j])
      }
    } else {
      // Move overflowing children to nextArticle
      for (let j = splitIndex; j < children.length; j++) {
        nextArticle.appendChild(children[j])
      }
    }

    currentSection.style.height = `${heightPx}px`
    currentSection.style.overflow = "hidden"
    resultPages.push({
      element: currentSection,
      widthPt,
      heightPt,
      isOversized,
    })

    // Advance to next page
    currentSection = nextSection
    currentArticle = nextArticle
  }

  return resultPages
}

// Split large table across pages by rows, keeping header row on subsequent pages
function attemptTableSplit(
  table: HTMLTableElement,
  availableHeight: number
): { keptTable: HTMLElement; overflowTable: HTMLElement } | null {
  const rows = Array.from(table.querySelectorAll("tr"))
  if (rows.length <= 1) return null

  // Header row detection
  let headerRow = table.querySelector("thead tr") || rows[0]
  const hasThead = !!table.querySelector("thead")

  let accHeight = 0
  let splitRowIndex = -1

  for (let i = 0; i < rows.length; i++) {
    const rowHeight = rows[i].offsetHeight
    if (accHeight + rowHeight <= availableHeight) {
      accHeight += rowHeight
    } else {
      if (i > 0) {
        splitRowIndex = i
      }
      break
    }
  }

  if (splitRowIndex <= 0 || splitRowIndex >= rows.length) {
    return null
  }

  // Clone table shell for overflow
  const overflowTable = table.cloneNode(false) as HTMLElement
  const overflowTbody = table.ownerDocument.createElement("tbody")
  overflowTable.appendChild(overflowTbody)

  // If header exists, duplicate header in overflow table
  if (headerRow) {
    const clonedHeader = headerRow.cloneNode(true) as HTMLElement
    if (hasThead) {
      const thead = table.ownerDocument.createElement("thead")
      thead.appendChild(clonedHeader)
      overflowTable.insertBefore(thead, overflowTbody)
    } else {
      overflowTbody.appendChild(clonedHeader)
    }
  }

  // Move overflowing rows to overflowTable
  for (let i = splitRowIndex; i < rows.length; i++) {
    overflowTbody.appendChild(rows[i])
  }

  return {
    keptTable: table,
    overflowTable,
  }
}
