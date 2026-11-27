import { PDFDocument } from "pdf-lib"
import {
  COMPRESSOR_CONFIG,
  CompressionLevel,
} from "./compressor-config"

export interface CompressionProgress {
  currentPage: number
  totalPages: number
  percent: number
  statusText: string
}

export type CompressionProgressCallback = (progress: CompressionProgress) => void

export interface CompressionResult {
  blob: Blob
  originalBytes: number
  compressedBytes: number
  pages: number
  mode: CompressionLevel
  reductionPercent: number
  isSmaller: boolean
}

export interface PdfFileValidation {
  isValid: boolean
  pageCount: number
  error?: string
}

/**
 * Validates a PDF file by checking:
 * 1. %PDF- header magic bytes
 * 2. Non-zero size and size limit (100 MB)
 * 3. Loading with pdf-lib to detect encryption and corruption
 */
export async function validateCompressorPdf(file: File): Promise<PdfFileValidation> {
  if (file.size === 0) {
    return {
      isValid: false,
      pageCount: 0,
      error: "The selected file is empty (0 bytes).",
    }
  }

  if (file.size > COMPRESSOR_CONFIG.MAX_FILE_BYTES) {
    return {
      isValid: false,
      pageCount: 0,
      error: `File exceeds the maximum limit of ${COMPRESSOR_CONFIG.MAX_FILE_MB} MB (${(file.size / (1024 * 1024)).toFixed(1)} MB).`,
    }
  }

  // Check magic header bytes (%PDF-)
  try {
    const headerBuffer = await file.slice(0, 5).arrayBuffer()
    const headerBytes = new Uint8Array(headerBuffer)
    const magic = String.fromCharCode(...headerBytes)
    if (magic !== "%PDF-") {
      return {
        isValid: false,
        pageCount: 0,
        error: "Selected file is not a valid PDF document (missing %PDF- header).",
      }
    }
  } catch {
    return {
      isValid: false,
      pageCount: 0,
      error: "Could not read file header.",
    }
  }

  // Validate with pdf-lib
  try {
    const arrayBuffer = await file.arrayBuffer()
    const doc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true })

    if (doc.isEncrypted) {
      return {
        isValid: false,
        pageCount: 0,
        error: "This PDF is password-protected. Remove its password and try again.",
      }
    }

    const count = doc.getPageCount()
    if (count === 0) {
      return {
        isValid: false,
        pageCount: 0,
        error: "This PDF document contains no pages.",
      }
    }

    return {
      isValid: true,
      pageCount: count,
    }
  } catch (err: any) {
    const message = (err?.message || "").toLowerCase()
    if (message.includes("password") || message.includes("encrypt")) {
      return {
        isValid: false,
        pageCount: 0,
        error: "This PDF is password-protected. Remove its password and try again.",
      }
    }
    return {
      isValid: false,
      pageCount: 0,
      error: "This file appears to be corrupted or is an unreadable PDF.",
    }
  }
}

/**
 * Main PDF Compression function.
 * Pure TypeScript logic with zero React dependencies.
 */
export async function compressPdf(
  file: File,
  level: CompressionLevel,
  options?: {
    onProgress?: CompressionProgressCallback
    signal?: AbortSignal
  }
): Promise<CompressionResult> {
  const { onProgress, signal } = options || {}
  const originalBytes = file.size

  if (signal?.aborted) {
    throw new DOMException("Compression cancelled", "AbortError")
  }

  // --------------------------------------------------------------------------
  // 1. LIGHT COMPRESSION: Lossless PDF structure optimization
  // --------------------------------------------------------------------------
  if (level === "light") {
    onProgress?.({
      currentPage: 0,
      totalPages: 0,
      percent: 30,
      statusText: "Optimizing file structure...",
    })

    const arrayBuffer = await file.arrayBuffer()
    if (signal?.aborted) {
      throw new DOMException("Compression cancelled", "AbortError")
    }

    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true })
    if (pdfDoc.isEncrypted) {
      throw new Error("This PDF is password-protected. Remove its password and try again.")
    }

    const pages = pdfDoc.getPageCount()

    // Clean optional non-essential metadata safely
    try {
      pdfDoc.setTitle("")
      pdfDoc.setAuthor("")
      pdfDoc.setSubject("")
      pdfDoc.setKeywords([])
      pdfDoc.setProducer("")
      pdfDoc.setCreator("")
    } catch {
      // safe fallback if metadata is malformed
    }

    if (signal?.aborted) {
      throw new DOMException("Compression cancelled", "AbortError")
    }

    onProgress?.({
      currentPage: 0,
      totalPages: pages,
      percent: 75,
      statusText: "Compressing object streams...",
    })

    const compressedUint8 = await pdfDoc.save({ useObjectStreams: true })
    const compressedBlob = new Blob([compressedUint8.buffer as ArrayBuffer], {
      type: "application/pdf",
    })
    const compressedBytes = compressedUint8.byteLength

    const reductionPercent = Math.max(
      0,
      Math.round((1 - compressedBytes / originalBytes) * 100)
    )
    const isSmaller = reductionPercent >= COMPRESSOR_CONFIG.MIN_REDUCTION_PERCENT

    onProgress?.({
      currentPage: pages,
      totalPages: pages,
      percent: 100,
      statusText: "Optimization complete!",
    })

    return {
      blob: compressedBlob,
      originalBytes,
      compressedBytes,
      pages,
      mode: "light",
      reductionPercent,
      isSmaller,
    }
  }

  // --------------------------------------------------------------------------
  // 2. BALANCED & STRONG: Intelligent page-by-page rasterization
  // --------------------------------------------------------------------------
  const levelConfig = COMPRESSOR_CONFIG.LEVELS[level]

  onProgress?.({
    currentPage: 0,
    totalPages: 0,
    percent: 5,
    statusText: "Loading PDF engine...",
  })

  // Dynamic import of pdfjs-dist
  const pdfjs = await import("pdfjs-dist")
  try {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.mjs",
      import.meta.url
    ).toString()
  } catch {
    pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version || "6.5.438"}/build/pdf.worker.min.mjs`
  }

  const arrayBuffer = await file.arrayBuffer()
  if (signal?.aborted) {
    throw new DOMException("Compression cancelled", "AbortError")
  }

  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(arrayBuffer),
    useSystemFonts: true,
  })

  const pdfDoc = await loadingTask.promise
  const totalPages = pdfDoc.numPages

  if (totalPages > COMPRESSOR_CONFIG.MAX_PAGES_RASTER) {
    throw new Error(
      `This PDF has ${totalPages} pages, exceeding the ${COMPRESSOR_CONFIG.MAX_PAGES_RASTER} page limit for ${levelConfig.label}. Please select Light Compression.`
    )
  }

  const newPdf = await PDFDocument.create()

  for (let i = 1; i <= totalPages; i++) {
    if (signal?.aborted) {
      throw new DOMException("Compression cancelled", "AbortError")
    }

    const pct = Math.round(5 + ((i - 1) / totalPages) * 85)
    onProgress?.({
      currentPage: i,
      totalPages,
      percent: pct,
      statusText: `Compressing page ${i} of ${totalPages}`,
    })

    const page = await pdfDoc.getPage(i)
    const targetScale = levelConfig.scale || 1.5
    let viewport = page.getViewport({ scale: targetScale })

    // Clamp dimension if exceeds canvas maximum
    if (
      viewport.width > COMPRESSOR_CONFIG.MAX_CANVAS_DIMENSION ||
      viewport.height > COMPRESSOR_CONFIG.MAX_CANVAS_DIMENSION
    ) {
      const maxDim = Math.max(viewport.width, viewport.height)
      const downscale = COMPRESSOR_CONFIG.MAX_CANVAS_DIMENSION / maxDim
      viewport = page.getViewport({ scale: targetScale * downscale })
    }

    const canvas = document.createElement("canvas")
    canvas.width = Math.floor(viewport.width)
    canvas.height = Math.floor(viewport.height)

    const ctx = canvas.getContext("2d", { alpha: false })
    if (!ctx) {
      canvas.width = 0
      canvas.height = 0
      page.cleanup()
      throw new Error("Unable to create canvas 2D rendering context.")
    }

    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    await page.render({
      canvasContext: ctx,
      viewport,
      canvas,
    }).promise

    if (signal?.aborted) {
      canvas.width = 0
      canvas.height = 0
      page.cleanup()
      throw new DOMException("Compression cancelled", "AbortError")
    }

    // Export to JPEG Blob
    const jpegQuality = levelConfig.quality ?? 0.72
    const jpegBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => {
          if (b) resolve(b)
          else reject(new Error(`Failed to convert page ${i} to image`))
        },
        "image/jpeg",
        jpegQuality
      )
    })

    const jpegBuffer = await jpegBlob.arrayBuffer()
    const embeddedImg = await newPdf.embedJpg(new Uint8Array(jpegBuffer))

    // Preserve original PDF page dimensions in points (72 pt per inch)
    const unscaledViewport = page.getViewport({ scale: 1.0 })
    const newPage = newPdf.addPage([unscaledViewport.width, unscaledViewport.height])
    newPage.drawImage(embeddedImg, {
      x: 0,
      y: 0,
      width: unscaledViewport.width,
      height: unscaledViewport.height,
    })

    // Free resources immediately
    canvas.width = 0
    canvas.height = 0
    page.cleanup()

    // Yield to browser event loop
    await new Promise((r) => setTimeout(r, 0))
  }

  if (signal?.aborted) {
    throw new DOMException("Compression cancelled", "AbortError")
  }

  onProgress?.({
    currentPage: totalPages,
    totalPages,
    percent: 95,
    statusText: "Finalizing compressed PDF...",
  })

  const savedBytes = await newPdf.save({ useObjectStreams: true })
  const compressedBlob = new Blob([savedBytes.buffer as ArrayBuffer], {
    type: "application/pdf",
  })
  const compressedBytes = savedBytes.byteLength

  const reductionPercent = Math.max(
    0,
    Math.round((1 - compressedBytes / originalBytes) * 100)
  )
  const isSmaller = reductionPercent >= COMPRESSOR_CONFIG.MIN_REDUCTION_PERCENT

  onProgress?.({
    currentPage: totalPages,
    totalPages,
    percent: 100,
    statusText: "Compression complete!",
  })

  return {
    blob: compressedBlob,
    originalBytes,
    compressedBytes,
    pages: totalPages,
    mode: level,
    reductionPercent,
    isSmaller,
  }
}
