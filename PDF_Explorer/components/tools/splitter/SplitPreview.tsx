import { useEffect, useState } from "react"
import { PdfPageRenderService } from "../../../src/services/pdfPageRenderService"

export interface SplitGroupInfo {
  index: number // 1-based file index
  firstPage: number
  lastPage: number
  pages: number[]
  label: string
}

interface SplitPreviewProps {
  groups: SplitGroupInfo[]
  renderer: PdfPageRenderService
}

function SplitPreviewChip({
  group,
  renderer,
}: {
  group: SplitGroupInfo
  renderer: PdfPageRenderService
}) {
  const [thumbUrl, setThumbUrl] = useState<string | null>(renderer.getCachedUrl(group.firstPage))
  const [aspectRatio, setAspectRatio] = useState(renderer.getAspectRatio(group.firstPage))

  useEffect(() => {
    if (!thumbUrl) {
      let cancelled = false
      renderer.renderPage(group.firstPage).then((url: string | null) => {
        if (!cancelled && url) {
          setThumbUrl(url)
          setAspectRatio(renderer.getAspectRatio(group.firstPage))
        }
      })
      return () => {
        cancelled = true
      }
    }
  }, [group.firstPage, renderer, thumbUrl])

  return (
    <div className={`splitter-preview-chip ${group.index % 2 === 0 ? "is-alt" : ""}`}>
      <div
        className="splitter-preview-chip__thumb"
        style={{ aspectRatio: `${1 / aspectRatio}` }}
      >
        {thumbUrl ? (
          <img src={thumbUrl} alt="" aria-hidden="true" className="splitter-preview-chip__img" />
        ) : (
          <div className="splitter-preview-chip__placeholder">
            <span>{group.firstPage}</span>
          </div>
        )}
      </div>
      <div className="splitter-preview-chip__meta">
        <span className="splitter-preview-chip__title">File {group.index}</span>
        <span className="splitter-preview-chip__pages">{group.label}</span>
        <span className="splitter-preview-chip__count">
          {group.pages.length} {group.pages.length === 1 ? "page" : "pages"}
        </span>
      </div>
    </div>
  )
}

export function SplitPreview({ groups, renderer }: SplitPreviewProps) {
  if (groups.length === 0) return null

  const displayGroups = groups.slice(0, 24)
  const remainingCount = groups.length - 24

  return (
    <div className="splitter-preview-area">
      <h4 className="splitter-preview-title">Split preview</h4>
      <div className="splitter-preview-list">
        {displayGroups.map((g) => (
          <SplitPreviewChip key={g.index} group={g} renderer={renderer} />
        ))}
        {remainingCount > 0 && (
          <div className="splitter-preview-chip-more">
            <span>+{remainingCount} more files</span>
          </div>
        )}
      </div>
    </div>
  )
}
