import { useEffect, useRef, useState } from "react"
import { getPdfJs } from "../../../src/services/thumbnailService"
import { DocumentAnalysis } from "../../../src/lib/pdf/pdf-to-word-analyze"
import { ConversionMode, LayoutPreference } from "../../../src/lib/pdf/pdf-to-word-config"
import { formatBytes } from "../../../src/utils/format"

interface PdfPagePreviewProps {
  file: File
  analysis: DocumentAnalysis | null
  mode: ConversionMode
  layout: LayoutPreference
}

export function PdfPagePreview({ file, analysis, mode, layout }: PdfPagePreviewProps) {
  const [thumbnails, setThumbnails] = useState<Record<number, string>>({})
  const containerRef = useRef<HTMLDivElement | null>(null)
  const observerRef = useRef<IntersectionObserver | null>(null)
  const renderedPagesRef = useRef<Set<number>>(new Set())

  const totalPages = analysis?.pageCount || 0

  useEffect(() => {
    // Clear and revoke old thumbnails on file change or unmount
    return () => {
      Object.values(thumbnails).forEach((url) => {
        try {
          URL.revokeObjectURL(url)
        } catch {
          // ignore
        }
      })
    }
  }, [file])

  useEffect(() => {
    if (!analysis || totalPages === 0) return

    let isCancelled = false
    let pdfDoc: any = null
    let loadingTask: any = null

    async function initObserver() {
      const pdfjs = await getPdfJs()
      const buf = await file.arrayBuffer()
      const bytes = new Uint8Array(buf)
      if (isCancelled) return

      loadingTask = pdfjs.getDocument({
        data: bytes.slice(),
        useSystemFonts: true,
      })
      pdfDoc = await loadingTask.promise
      if (isCancelled) return

      observerRef.current = new IntersectionObserver(
        (entries) => {
          entries.forEach(async (entry) => {
            if (!entry.isIntersecting) return
            const pageNum = Number(entry.target.getAttribute("data-page-num"))
            if (!pageNum || renderedPagesRef.current.has(pageNum)) return

            renderedPagesRef.current.add(pageNum)

            try {
              const page = await pdfDoc.getPage(pageNum)
              const vp = page.getViewport({ scale: 0.35 })
              const canvas = document.createElement("canvas")
              canvas.width = Math.round(vp.width)
              canvas.height = Math.round(vp.height)
              const ctx = canvas.getContext("2d")
              if (ctx) {
                await page.render({ canvasContext: ctx, viewport: vp, canvas }).promise
                canvas.toBlob((blob) => {
                  if (blob && !isCancelled) {
                    const url = URL.createObjectURL(blob)
                    setThumbnails((prev) => ({ ...prev, [pageNum]: url }))
                  }
                  canvas.width = 0
                  canvas.height = 0
                }, "image/jpeg", 0.8)
              }
            } catch {
              // ignore thumbnail errors
            }
          })
        },
        { root: containerRef.current, threshold: 0.1 }
      )

      // Observe all thumbnail placeholder elements
      const targets = containerRef.current?.querySelectorAll("[data-page-num]")
      targets?.forEach((t) => observerRef.current?.observe(t))
    }

    initObserver()

    return () => {
      isCancelled = true
      observerRef.current?.disconnect()
      if (pdfDoc) {
        try {
          pdfDoc.cleanup()
        } catch {
          // ignore
        }
      }
      try {
        loadingTask?.destroy()
      } catch {
        // ignore
      }
    }
  }, [analysis, file, totalPages])

  // Classification summary text
  let detectedTypeDesc = "Analyzing…"
  if (analysis) {
    if (analysis.classification === "text") {
      detectedTypeDesc = `Text-based (${analysis.textPageCount} text ${analysis.textPageCount === 1 ? "page" : "pages"})`
    } else if (analysis.classification === "scanned") {
      detectedTypeDesc = `Scanned (${analysis.scannedPageCount} scanned ${analysis.scannedPageCount === 1 ? "page" : "pages"})`
    } else if (analysis.classification === "mixed") {
      detectedTypeDesc = `Mixed (${analysis.textPageCount} text · ${analysis.scannedPageCount} scanned)`
    } else {
      detectedTypeDesc = "Empty (0 readable pages)"
    }
  }

  const modeLabel = mode === "ocr" ? "OCR Conversion" : "Standard Conversion"
  const layoutLabel = layout === "preserve" ? "Preserve Original Layout" : "Prioritize Editable Text"

  return (
    <div className="pdftoword-preview-panel">
      <p className="eyebrow pdftoword-section-eyebrow">PREVIEW</p>

      {/* (a) Page Thumbnails Strip */}
      <div className="pdftoword-thumbnails-container" ref={containerRef}>
        {analysis?.pages.map((p) => {
          const thumbUrl = thumbnails[p.pageNumber]
          const isScanned = p.classification === "image"

          return (
            <div
              key={p.pageNumber}
              className="pdftoword-thumb-card"
              data-page-num={p.pageNumber}
            >
              <div className="pdftoword-thumb-wrapper">
                {thumbUrl ? (
                  <img
                    src={thumbUrl}
                    alt={`Page ${p.pageNumber}`}
                    className="pdftoword-thumb-img"
                    loading="lazy"
                  />
                ) : (
                  <div className="pdftoword-thumb-loader">
                    <span>{p.pageNumber}</span>
                  </div>
                )}
                {isScanned && (
                  <span className="pdftoword-thumb-scanned-tag" title="Scanned / image-only page">
                    Scanned
                  </span>
                )}
              </div>
              <span className="pdftoword-thumb-label">Page {p.pageNumber}</span>
            </div>
          )
        })}
      </div>

      {/* (b) Document Information List */}
      <div className="pdftoword-doc-info">
        <h4 className="pdftoword-doc-info__heading">Document Summary</h4>
        <dl className="pdftoword-doc-info__list">
          <div className="pdftoword-doc-info__row">
            <dt>File name:</dt>
            <dd title={file.name}>{file.name}</dd>
          </div>
          <div className="pdftoword-doc-info__row">
            <dt>File size:</dt>
            <dd>{formatBytes(file.size)}</dd>
          </div>
          <div className="pdftoword-doc-info__row">
            <dt>Total pages:</dt>
            <dd>{totalPages}</dd>
          </div>
          <div className="pdftoword-doc-info__row">
            <dt>Detected type:</dt>
            <dd>{detectedTypeDesc}</dd>
          </div>
          <div className="pdftoword-doc-info__row">
            <dt>Mode:</dt>
            <dd>{modeLabel}</dd>
          </div>
          <div className="pdftoword-doc-info__row">
            <dt>Layout:</dt>
            <dd>{layoutLabel}</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
