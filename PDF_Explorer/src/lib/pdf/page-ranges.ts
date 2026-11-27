/**
 * Pure parsing and validation for page range strings.
 * Zero external imports.
 */

export interface ParsedRanges {
  pages: number[] // Deduplicated, sorted 1-based page numbers
  ranges: [number, number][] // Normalized [start, end] pairs for each token
  warnings: string[]
  error?: string
}

export interface SplitRangesResult {
  groups: number[][] // Array of page number groups, one group per token
  error?: string
  warnings: string[]
  uncoveredCount: number
}

/**
 * Normalizes dashes (en-dash, em-dash, minus) to standard hyphen.
 */
function normalizeDashes(input: string): string {
  return input.replace(/[\u2010\u2011\u2012\u2013\u2014\u2015\u2212]/g, "-")
}

/**
 * Parses a page range string for Extract mode (e.g. "1-3, 7, 10-12").
 * Deduplicates overlapping pages and returns a sorted set of page numbers.
 */
export function parseExtractRanges(input: string, maxPages: number): ParsedRanges {
  const trimmed = input.trim()
  if (!trimmed) {
    return { pages: [], ranges: [], warnings: [] }
  }

  const normalized = normalizeDashes(trimmed)
  // Check for leading or trailing commas (allowed, trimmed)
  const clean = normalized.replace(/^,+|,+$/g, "")
  if (!clean) {
    return { pages: [], ranges: [], warnings: [] }
  }

  const tokens = clean.split(",")
  const seenPages = new Set<number>()
  const duplicates = new Set<number>()
  const parsedRanges: [number, number][] = []
  const warnings: string[] = []

  for (let i = 0; i < tokens.length; i++) {
    const rawToken = tokens[i].trim()
    if (!rawToken) {
      return {
        pages: [],
        ranges: [],
        warnings: [],
        error: "Empty range token detected (e.g. multiple consecutive commas).",
      }
    }

    if (rawToken.includes("-")) {
      const parts = rawToken.split("-")
      if (parts.length !== 2) {
        return {
          pages: [],
          ranges: [],
          warnings: [],
          error: `"${rawToken}" isn't a valid page number or range.`,
        }
      }

      const startStr = parts[0].trim()
      const endStr = parts[1].trim()

      if (!/^\d+$/.test(startStr) || !/^\d+$/.test(endStr)) {
        return {
          pages: [],
          ranges: [],
          warnings: [],
          error: `"${rawToken}" isn't a valid page number or range.`,
        }
      }

      const start = parseInt(startStr, 10)
      const end = parseInt(endStr, 10)

      if (start <= 0 || end <= 0) {
        return {
          pages: [],
          ranges: [],
          warnings: [],
          error: "Pages start at 1. Page numbers must be greater than 0.",
        }
      }

      if (start > end) {
        return {
          pages: [],
          ranges: [],
          warnings: [],
          error: `"${rawToken}" is backwards. Use ${end}-${start}.`,
        }
      }

      if (end > maxPages) {
        return {
          pages: [],
          ranges: [],
          warnings: [],
          error: `Page ${end} doesn't exist. This PDF has ${maxPages} pages.`,
        }
      }

      parsedRanges.push([start, end])
      for (let p = start; p <= end; p++) {
        if (seenPages.has(p)) {
          duplicates.add(p)
        } else {
          seenPages.add(p)
        }
      }
    } else {
      if (!/^\d+$/.test(rawToken)) {
        return {
          pages: [],
          ranges: [],
          warnings: [],
          error: `"${rawToken}" isn't a valid page number or range.`,
        }
      }

      const p = parseInt(rawToken, 10)
      if (p <= 0) {
        return {
          pages: [],
          ranges: [],
          warnings: [],
          error: "Pages start at 1. Page numbers must be greater than 0.",
        }
      }

      if (p > maxPages) {
        return {
          pages: [],
          ranges: [],
          warnings: [],
          error: `Page ${p} doesn't exist. This PDF has ${maxPages} pages.`,
        }
      }

      parsedRanges.push([p, p])
      if (seenPages.has(p)) {
        duplicates.add(p)
      } else {
        seenPages.add(p)
      }
    }
  }

  if (duplicates.size > 0) {
    const dupList = Array.from(duplicates).sort((a, b) => a - b)
    if (dupList.length === 1) {
      warnings.push(`Page ${dupList[0]} was listed more than once and will be included once.`)
    } else {
      warnings.push(`Pages ${dupList.join(", ")} were listed more than once and will be included once.`)
    }
  }

  const pages = Array.from(seenPages).sort((a, b) => a - b)
  return { pages, ranges: parsedRanges, warnings }
}

/**
 * Formats a sorted array of page numbers into canonical compact form,
 * e.g. [1, 2, 3, 7, 10, 11, 12] -> "1-3, 7, 10-12".
 */
export function formatCompactPageRanges(pages: number[]): string {
  if (pages.length === 0) return ""
  const sorted = Array.from(new Set(pages)).sort((a, b) => a - b)

  const ranges: string[] = []
  let start = sorted[0]
  let prev = sorted[0]

  for (let i = 1; i < sorted.length; i++) {
    const cur = sorted[i]
    if (cur === prev + 1) {
      prev = cur
    } else {
      ranges.push(start === prev ? `${start}` : `${start}-${prev}`)
      start = cur
      prev = cur
    }
  }
  ranges.push(start === prev ? `${start}` : `${start}-${prev}`)

  return ranges.join(", ")
}

/**
 * Parses custom page ranges for Split mode (e.g. "1-4, 5-12, 13-14").
 * In Split mode, overlapping ranges are an ERROR that blocks splitting.
 * Uncovered pages are allowed with an info notice.
 */
export function parseCustomSplitRanges(input: string, maxPages: number): SplitRangesResult {
  const trimmed = input.trim()
  if (!trimmed) {
    return { groups: [], warnings: [], uncoveredCount: 0 }
  }

  const normalized = normalizeDashes(trimmed)
  const clean = normalized.replace(/^,+|,+$/g, "")
  if (!clean) {
    return { groups: [], warnings: [], uncoveredCount: 0 }
  }

  const tokens = clean.split(",")
  const groups: number[][] = []
  const tokenRangeBounds: [number, number, string][] = []
  const claimedPages = new Map<number, string>() // page -> token label

  for (let i = 0; i < tokens.length; i++) {
    const rawToken = tokens[i].trim()
    if (!rawToken) {
      return {
        groups: [],
        warnings: [],
        uncoveredCount: 0,
        error: "Empty range token detected (e.g. multiple consecutive commas).",
      }
    }

    let start: number
    let end: number

    if (rawToken.includes("-")) {
      const parts = rawToken.split("-")
      if (parts.length !== 2) {
        return {
          groups: [],
          warnings: [],
          uncoveredCount: 0,
          error: `"${rawToken}" isn't a valid page number or range.`,
        }
      }
      const sStr = parts[0].trim()
      const eStr = parts[1].trim()
      if (!/^\d+$/.test(sStr) || !/^\d+$/.test(eStr)) {
        return {
          groups: [],
          warnings: [],
          uncoveredCount: 0,
          error: `"${rawToken}" isn't a valid page number or range.`,
        }
      }
      start = parseInt(sStr, 10)
      end = parseInt(eStr, 10)

      if (start <= 0 || end <= 0) {
        return {
          groups: [],
          warnings: [],
          uncoveredCount: 0,
          error: "Pages start at 1. Page numbers must be greater than 0.",
        }
      }

      if (start > end) {
        return {
          groups: [],
          warnings: [],
          uncoveredCount: 0,
          error: `"${rawToken}" is backwards. Use ${end}-${start}.`,
        }
      }

      if (end > maxPages) {
        return {
          groups: [],
          warnings: [],
          uncoveredCount: 0,
          error: `Page ${end} doesn't exist. This PDF has ${maxPages} pages.`,
        }
      }
    } else {
      if (!/^\d+$/.test(rawToken)) {
        return {
          groups: [],
          warnings: [],
          uncoveredCount: 0,
          error: `"${rawToken}" isn't a valid page number or range.`,
        }
      }
      start = parseInt(rawToken, 10)
      end = start

      if (start <= 0) {
        return {
          groups: [],
          warnings: [],
          uncoveredCount: 0,
          error: "Pages start at 1. Page numbers must be greater than 0.",
        }
      }

      if (start > maxPages) {
        return {
          groups: [],
          warnings: [],
          uncoveredCount: 0,
          error: `Page ${start} doesn't exist. This PDF has ${maxPages} pages.`,
        }
      }
    }

    const currentTokenLabel = start === end ? `${start}` : `${start}-${end}`
    const tokenPages: number[] = []

    for (let p = start; p <= end; p++) {
      if (claimedPages.has(p)) {
        const prevLabel = claimedPages.get(p)!
        // Find overlapping range
        return {
          groups: [],
          warnings: [],
          uncoveredCount: 0,
          error: `Ranges ${prevLabel} and ${currentTokenLabel} overlap on page ${p}.`,
        }
      }
      claimedPages.set(p, currentTokenLabel)
      tokenPages.push(p)
    }

    groups.push(tokenPages)
    tokenRangeBounds.push([start, end, currentTokenLabel])
  }

  const uncoveredCount = maxPages - claimedPages.size
  const warnings: string[] = []
  if (uncoveredCount > 0) {
    warnings.push(`${uncoveredCount} ${uncoveredCount === 1 ? "page isn't" : "pages aren't"} included in any file.`)
  }

  return { groups, warnings, uncoveredCount }
}
