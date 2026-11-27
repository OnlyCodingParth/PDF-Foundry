import { ConversionMode, LayoutPreference, LIMITS, COPY } from "../../../src/lib/pdf/pdf-to-word-config"
import { DocumentAnalysis } from "../../../src/lib/pdf/pdf-to-word-analyze"

interface ConversionSettingsProps {
  mode: ConversionMode
  onModeChange: (mode: ConversionMode) => void
  layout: LayoutPreference
  onLayoutChange: (layout: LayoutPreference) => void
  analysis: DocumentAnalysis | null
  disabled?: boolean
}

export function ConversionSettings({
  mode,
  onModeChange,
  layout,
  onLayoutChange,
  analysis,
  disabled,
}: ConversionSettingsProps) {
  const pageCount = analysis?.pageCount || 0
  const isOcrOverLimit = pageCount > LIMITS.MAX_PAGES_OCR
  const isScannedDoc = analysis?.classification === "scanned"

  return (
    <div className="pdftoword-settings-panel">
      <p className="eyebrow pdftoword-section-eyebrow">CONVERSION SETTINGS</p>

      {/* 1. Output Format Card (Static Info Card) */}
      <div className="pdftoword-setting-group">
        <label className="pdftoword-setting-label">1. Output Format</label>
        <div className="pdftoword-format-card" aria-label="Output format: Microsoft Word (.docx)">
          <div className="pdftoword-format-glyph">
            <span className="pdftoword-format-tag">DOCX</span>
          </div>
          <div className="pdftoword-format-info">
            <span className="pdftoword-format-title">Microsoft Word (.docx)</span>
            <span className="pdftoword-format-subtitle">Editable Word document</span>
          </div>
        </div>
      </div>

      {/* 2. Conversion Mode */}
      <div className="pdftoword-setting-group">
        <label className="pdftoword-setting-label" id="pdftoword-mode-label">
          2. Conversion Mode
        </label>
        <div
          className="pdftoword-radio-group"
          role="radiogroup"
          aria-labelledby="pdftoword-mode-label"
        >
          {/* Standard Conversion */}
          <label
            className={`pdftoword-radio-card ${mode === "standard" ? "is-selected" : ""} ${disabled ? "is-disabled" : ""}`}
          >
            <input
              type="radio"
              name="conversionMode"
              value="standard"
              checked={mode === "standard"}
              onChange={() => onModeChange("standard")}
              disabled={disabled}
              className="pdftoword-radio-native"
            />
            <div className="pdftoword-radio-content">
              <span className="pdftoword-radio-title">Standard Conversion</span>
              <span className="pdftoword-radio-desc">{COPY.standardDesc}</span>
            </div>
          </label>

          {/* OCR Conversion */}
          <label
            className={`pdftoword-radio-card ${mode === "ocr" ? "is-selected" : ""} ${isOcrOverLimit || disabled ? "is-disabled" : ""}`}
            aria-describedby={isOcrOverLimit ? "ocr-limit-desc" : undefined}
          >
            <input
              type="radio"
              name="conversionMode"
              value="ocr"
              checked={mode === "ocr"}
              onChange={() => onModeChange("ocr")}
              disabled={isOcrOverLimit || disabled}
              className="pdftoword-radio-native"
            />
            <div className="pdftoword-radio-content">
              <span className="pdftoword-radio-title">OCR Conversion</span>
              <span className="pdftoword-radio-desc">{COPY.ocrDesc}</span>
              {isOcrOverLimit && (
                <span id="ocr-limit-desc" className="pdftoword-radio-warn">
                  OCR supports up to 50 pages per document.
                </span>
              )}
            </div>
          </label>
        </div>

        {/* Dynamic Helper Note */}
        {isScannedDoc && mode === "standard" && (
          <p className="pdftoword-setting-warning" role="alert">
            This PDF has little or no selectable text. Standard conversion will produce a nearly empty document.
          </p>
        )}
        {analysis?.recommendedMode === "ocr" && (
          <p className="pdftoword-setting-hint">
            We detected scanned pages, so OCR is recommended. Pages that already contain text are converted directly; scanned pages are read with OCR.
          </p>
        )}
      </div>

      {/* 3. Layout Preference */}
      <div className="pdftoword-setting-group">
        <label className="pdftoword-setting-label" id="pdftoword-layout-label">
          3. Layout Preference
        </label>
        <div
          className="pdftoword-radio-group"
          role="radiogroup"
          aria-labelledby="pdftoword-layout-label"
        >
          {/* Preserve Original Layout */}
          <label
            className={`pdftoword-radio-card ${layout === "preserve" ? "is-selected" : ""} ${disabled ? "is-disabled" : ""}`}
          >
            <input
              type="radio"
              name="layoutPreference"
              value="preserve"
              checked={layout === "preserve"}
              onChange={() => onLayoutChange("preserve")}
              disabled={disabled}
              className="pdftoword-radio-native"
            />
            <div className="pdftoword-radio-content">
              <span className="pdftoword-radio-title">Preserve Original Layout</span>
              <span className="pdftoword-radio-desc">{COPY.preserveDesc}</span>
            </div>
          </label>

          {/* Prioritize Editable Text */}
          <label
            className={`pdftoword-radio-card ${layout === "editable" ? "is-selected" : ""} ${disabled ? "is-disabled" : ""}`}
          >
            <input
              type="radio"
              name="layoutPreference"
              value="editable"
              checked={layout === "editable"}
              onChange={() => onLayoutChange("editable")}
              disabled={disabled}
              className="pdftoword-radio-native"
            />
            <div className="pdftoword-radio-content">
              <span className="pdftoword-radio-title">Prioritize Editable Text</span>
              <span className="pdftoword-radio-desc">{COPY.editableDesc}</span>
            </div>
          </label>
        </div>
      </div>
    </div>
  )
}
