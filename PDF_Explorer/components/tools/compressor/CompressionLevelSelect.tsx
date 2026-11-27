import React, { useState, useRef, useEffect, useId } from "react"
import {
  CompressionLevel,
  COMPRESSOR_CONFIG,
  CompressionLevelConfig,
} from "../../../src/lib/pdf/compressor-config"

interface CompressionLevelSelectProps {
  value: CompressionLevel
  onChange: (level: CompressionLevel) => void
  disabled?: boolean
}

const LEVEL_KEYS: CompressionLevel[] = ["light", "balanced", "strong"]

export function CompressionLevelSelect({
  value,
  onChange,
  disabled = false,
}: CompressionLevelSelectProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(() =>
    LEVEL_KEYS.indexOf(value)
  )
  const containerRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listboxRef = useRef<HTMLUListElement>(null)
  const headingId = useId()
  const listboxId = useId()

  const currentConfig: CompressionLevelConfig = COMPRESSOR_CONFIG.LEVELS[value]

  // Synchronize highlighted index when value changes or dropdown opens
  useEffect(() => {
    const idx = LEVEL_KEYS.indexOf(value)
    if (idx !== -1) setHighlightedIndex(idx)
  }, [value, isOpen])

  // Click outside listener
  useEffect(() => {
    if (!isOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [isOpen])

  const selectOption = (key: CompressionLevel) => {
    onChange(key)
    setIsOpen(false)
    buttonRef.current?.focus()
  }

  // Handle keyboard interaction on trigger button & listbox
  const handleButtonKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return

    switch (e.key) {
      case "ArrowDown":
      case "Enter":
      case " ":
        e.preventDefault()
        setIsOpen(true)
        break
      case "ArrowUp":
        e.preventDefault()
        setIsOpen(true)
        break
      default:
        break
    }
  }

  const handleListboxKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault()
        setHighlightedIndex((prev) => (prev + 1) % LEVEL_KEYS.length)
        break
      case "ArrowUp":
        e.preventDefault()
        setHighlightedIndex((prev) => (prev - 1 + LEVEL_KEYS.length) % LEVEL_KEYS.length)
        break
      case "Home":
        e.preventDefault()
        setHighlightedIndex(0)
        break
      case "End":
        e.preventDefault()
        setHighlightedIndex(LEVEL_KEYS.length - 1)
        break
      case "Enter":
      case " ":
        e.preventDefault()
        selectOption(LEVEL_KEYS[highlightedIndex])
        break
      case "Escape":
        e.preventDefault()
        setIsOpen(false)
        buttonRef.current?.focus()
        break
      case "Tab":
        setIsOpen(false)
        break
      default:
        break
    }
  }

  return (
    <div className="compression-select-container" ref={containerRef}>
      <h3 id={headingId} className="compression-select-heading">
        Choose Your Compression Level
      </h3>

      <div className="compression-select-dropdown-wrap">
        <button
          ref={buttonRef}
          type="button"
          id={`${listboxId}-btn`}
          className={`compression-select-button ${isOpen ? "is-open" : ""}`}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-labelledby={`${headingId} ${listboxId}-btn`}
          aria-controls={listboxId}
          disabled={disabled}
          onClick={() => setIsOpen(!isOpen)}
          onKeyDown={handleButtonKeyDown}
        >
          <span className="compression-select-button__text">
            <b>{currentConfig.label}</b> — {currentConfig.sublabel}
            {currentConfig.isRecommended && (
              <span className="compression-recommended-badge">Recommended</span>
            )}
          </span>
          <span className="compression-select-button__arrow" aria-hidden="true">
            ⌄
          </span>
        </button>

        {isOpen && (
          <ul
            ref={listboxRef}
            id={listboxId}
            role="listbox"
            tabIndex={-1}
            aria-labelledby={headingId}
            aria-activedescendant={`${listboxId}-opt-${LEVEL_KEYS[highlightedIndex]}`}
            className="compression-select-listbox"
            onKeyDown={handleListboxKeyDown}
          >
            {LEVEL_KEYS.map((key, index) => {
              const opt = COMPRESSOR_CONFIG.LEVELS[key]
              const isSelected = value === key
              const isHighlighted = highlightedIndex === index

              return (
                <li
                  key={key}
                  id={`${listboxId}-opt-${key}`}
                  role="option"
                  aria-selected={isSelected}
                  className={`compression-select-option ${
                    isSelected ? "is-selected" : ""
                  } ${isHighlighted ? "is-highlighted" : ""}`}
                  onClick={() => selectOption(key)}
                  onMouseEnter={() => setHighlightedIndex(index)}
                >
                  <div className="compression-option-content">
                    <div className="compression-option-title-row">
                      <span className="compression-option-label">
                        {opt.label} — {opt.sublabel}
                      </span>
                      {opt.isRecommended && (
                        <span className="compression-recommended-badge">
                          Recommended
                        </span>
                      )}
                    </div>
                  </div>
                  {isSelected && (
                    <span className="compression-option-check" aria-hidden="true">
                      ✓
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {/* Helper text & level notes */}
      <div className="compression-select-notes">
        <p className="compression-helper-text">
          Stronger compression gives a smaller file but may reduce image quality.
        </p>
        <p className="compression-level-note" role="status">
          {currentConfig.note}
        </p>
      </div>
    </div>
  )
}
