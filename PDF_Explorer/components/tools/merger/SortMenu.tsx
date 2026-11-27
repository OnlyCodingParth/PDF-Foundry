import React, { useState, useRef, useEffect } from "react"

interface SortMenuProps {
  onSortAZ: () => void
  onSortZA: () => void
  disabled?: boolean
}

export function SortMenu({ onSortAZ, onSortZA, disabled = false }: SortMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [activeLabel, setActiveLabel] = useState("Sort A–Z")
  const containerRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [isOpen])

  const handleSelect = (type: "AZ" | "ZA") => {
    if (type === "AZ") {
      setActiveLabel("Name A–Z")
      onSortAZ()
    } else {
      setActiveLabel("Name Z–A")
      onSortZA()
    }
    setIsOpen(false)
    buttonRef.current?.focus()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsOpen(false)
      buttonRef.current?.focus()
    } else if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      if (!isOpen) {
        e.preventDefault()
        setIsOpen(true)
      }
    }
  }

  return (
    <div className="merger-sort-menu-wrap" ref={containerRef}>
      <button
        ref={buttonRef}
        type="button"
        className="merger-sort-btn"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
      >
        <span>{activeLabel}</span>
        <span className="merger-sort-chevron" aria-hidden="true">⌄</span>
      </button>

      {isOpen && (
        <ul className="merger-sort-dropdown" role="menu" aria-label="Sort PDF files">
          <li role="none">
            <button
              type="button"
              role="menuitem"
              className="merger-sort-item"
              onClick={() => handleSelect("AZ")}
            >
              Name A–Z
            </button>
          </li>
          <li role="none">
            <button
              type="button"
              role="menuitem"
              className="merger-sort-item"
              onClick={() => handleSelect("ZA")}
            >
              Name Z–A
            </button>
          </li>
        </ul>
      )}
    </div>
  )
}
