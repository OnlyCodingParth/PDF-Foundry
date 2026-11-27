import React from "react"
import {
  PageSizeOption,
  PageOrientationOption,
  QualityOption,
} from "../../../src/lib/pdf/word-to-pdf-config"

interface ConversionSettingsProps {
  pageSize: PageSizeOption
  orientation: PageOrientationOption
  quality: QualityOption
  onPageSizeChange: (size: PageSizeOption) => void
  onOrientationChange: (orientation: PageOrientationOption) => void
  onQualityChange: (quality: QualityOption) => void
  disabled?: boolean
}

export function ConversionSettings({
  pageSize,
  orientation,
  quality,
  onPageSizeChange,
  onOrientationChange,
  onQualityChange,
  disabled = false,
}: ConversionSettingsProps) {
  return (
    <div className="wordtopdf-settings">
      <span className="wordtopdf-eyebrow">CONVERSION SETTINGS</span>

      {/* 1. Output Format — Static Card */}
      <div className="wordtopdf-setting-group">
        <label className="wordtopdf-setting-label">Output Format</label>
        <div className="wordtopdf-format-card" aria-readonly="true">
          <div className="wordtopdf-format-icon" aria-hidden="true">
            <svg viewBox="0 0 28 34" width="22" height="28" fill="none">
              <rect x="2" y="2" width="24" height="30" rx="4" fill="#FFFFFF" stroke="#C91F2B" strokeWidth="2" />
              <path d="M7 11h14M7 16h14M7 21h10" stroke="#FECACA" strokeWidth="2" strokeLinecap="round" />
              <rect x="11" y="20" width="13" height="10" rx="2" fill="#C91F2B" />
              <text x="17.5" y="27" fill="#FFFFFF" fontSize="6.5" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">PDF</text>
            </svg>
          </div>
          <div className="wordtopdf-format-info">
            <p className="wordtopdf-format-title">PDF Document</p>
            <p className="wordtopdf-format-subtitle">Portable Document Format</p>
          </div>
        </div>
      </div>

      {/* 2. Page Size */}
      <fieldset className="wordtopdf-setting-group">
        <legend className="wordtopdf-setting-label">Page Size</legend>
        <div className="wordtopdf-pills" role="radiogroup" aria-label="Page Size">
          {(
            [
              { id: "original", label: "Original Document Size" },
              { id: "a4", label: "A4" },
              { id: "letter", label: "Letter" },
            ] as const
          ).map((opt) => (
            <label
              key={opt.id}
              className={`wordtopdf-pill ${pageSize === opt.id ? "is-selected" : ""}`}
            >
              <input
                type="radio"
                name="wordtopdf-page-size"
                value={opt.id}
                checked={pageSize === opt.id}
                onChange={() => onPageSizeChange(opt.id)}
                disabled={disabled}
                className="sr-only"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
        <p className="wordtopdf-setting-helper">
          {pageSize === "original"
            ? "Uses each section's page size from the document."
            : "Text reflows to fit the new page size."}
        </p>
      </fieldset>

      {/* 3. Page Orientation */}
      <fieldset className="wordtopdf-setting-group">
        <legend className="wordtopdf-setting-label">Page Orientation</legend>
        <div className="wordtopdf-pills" role="radiogroup" aria-label="Page Orientation">
          {(
            [
              { id: "auto", label: "Auto Detect" },
              { id: "portrait", label: "Portrait" },
              { id: "landscape", label: "Landscape" },
            ] as const
          ).map((opt) => (
            <label
              key={opt.id}
              className={`wordtopdf-pill ${orientation === opt.id ? "is-selected" : ""}`}
            >
              <input
                type="radio"
                name="wordtopdf-orientation"
                value={opt.id}
                checked={orientation === opt.id}
                onChange={() => onOrientationChange(opt.id)}
                disabled={disabled}
                className="sr-only"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
        <p className="wordtopdf-setting-helper">
          {orientation === "auto"
            ? "Follows each section's orientation in the document."
            : "Applies to every page."}
        </p>
      </fieldset>

      {/* 4. Document Quality */}
      <fieldset className="wordtopdf-setting-group">
        <legend className="wordtopdf-setting-label">Document Quality</legend>
        <div className="wordtopdf-pills" role="radiogroup" aria-label="Document Quality">
          {(
            [
              { id: "standard", label: "Standard" },
              { id: "high", label: "High" },
              { id: "best", label: "Best" },
            ] as const
          ).map((opt) => (
            <label
              key={opt.id}
              className={`wordtopdf-pill ${quality === opt.id ? "is-selected" : ""}`}
            >
              <input
                type="radio"
                name="wordtopdf-quality"
                value={opt.id}
                checked={quality === opt.id}
                onChange={() => onQualityChange(opt.id)}
                disabled={disabled}
                className="sr-only"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
        <p className="wordtopdf-setting-helper">
          {quality === "standard" && "Smallest file, good for sharing."}
          {quality === "high" && "Sharp text, balanced size."}
          {quality === "best" && "Maximum sharpness, largest file."}
        </p>
      </fieldset>

      {/* Honest Inherent Limitation Note */}
      <p className="wordtopdf-settings-disclaimer">
        Pages are reproduced as high-resolution images, so text in the PDF isn't selectable or searchable.
      </p>
    </div>
  )
}
