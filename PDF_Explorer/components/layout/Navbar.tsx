import React from "react"
import { useLocation } from "wouter"

const NAV_TOOLS = [
  { name: "PDF Compressor", slug: "pdf-compressor", href: "/compress-pdf" },
  { name: "PDF Merger", slug: "pdf-merger", href: "/merge-pdf" },
  { name: "PDF Splitter", slug: "pdf-splitter", href: "/split-pdf" },
  { name: "PDF to Image", slug: "pdf-to-image", href: "/pdf-to-image" },
  { name: "Image to PDF", slug: "image-to-pdf", href: "/image-to-pdf" },
  { name: "PDF to Word", slug: "pdf-to-word", href: "/pdf-to-word" },
  { name: "Word to PDF", slug: "word-to-pdf", href: "/word-to-pdf" },
  { name: "PDF Protector", slug: "pdf-protector", href: "/tools/pdf-protector" },
]

export function Navbar() {
    const [location, setLocation] = useLocation()
    const isHome = location === "/"

    const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, targetHref: string) => {
        if (targetHref === "/compress-pdf") {
            e.preventDefault()
            setLocation("/compress-pdf")
            window.scrollTo({ top: 0, left: 0, behavior: "instant" })
            return
        }

    if (targetHref === "/merge-pdf") {
      e.preventDefault()
      setLocation("/merge-pdf")
      window.scrollTo({ top: 0, left: 0, behavior: "instant" })
      return
    }

    if (targetHref === "/split-pdf") {
      e.preventDefault()
      setLocation("/split-pdf")
      window.scrollTo({ top: 0, left: 0, behavior: "instant" })
      return
    }

    if (targetHref === "/pdf-to-image") {
      e.preventDefault()
      setLocation("/pdf-to-image")
      window.scrollTo({ top: 0, left: 0, behavior: "instant" })
      return
    }

    if (targetHref === "/image-to-pdf") {
      e.preventDefault()
      setLocation("/image-to-pdf")
      window.scrollTo({ top: 0, left: 0, behavior: "instant" })
      return
    }

    if (targetHref === "/pdf-to-word") {
      e.preventDefault()
      setLocation("/pdf-to-word")
      window.scrollTo({ top: 0, left: 0, behavior: "instant" })
      return
    }

    if (targetHref === "/word-to-pdf") {
      e.preventDefault()
      setLocation("/word-to-pdf")
      window.scrollTo({ top: 0, left: 0, behavior: "instant" })
      return
    }

        if (targetHref === "/" || targetHref === "/#home" || targetHref === "#home") {
            if (isHome) {
                e.preventDefault()
                const el = document.getElementById("home")
                if (el) el.scrollIntoView({ behavior: "smooth" })
            } else {
                e.preventDefault()
                setLocation("/")
                window.scrollTo({ top: 0, left: 0, behavior: "instant" })
            }
            return
        }

        if (targetHref.startsWith("/#") || targetHref.startsWith("#")) {
            const targetId = targetHref.replace(/^\/?#/, "")
            if (isHome) {
                e.preventDefault()
                const el = document.getElementById(targetId)
                if (el) {
                    el.scrollIntoView({ behavior: "smooth" })
                    window.history.pushState(null, "", `#${targetId}`)
                }
            } else {
                e.preventDefault()
                setLocation("/")
                setTimeout(() => {
                    const el = document.getElementById(targetId)
                    if (el) {
                        el.scrollIntoView({ behavior: "smooth" })
                        window.history.pushState(null, "", `#${targetId}`)
                    }
                }, 120)
            }
        }
    }

    return (
        <header className="topbar" id="top">
            <nav className="page-shell nav">
                <a
                    className="brand"
                    href={isHome ? "#home" : "/"}
                    onClick={(e) => handleNavClick(e, isHome ? "#home" : "/")}
                >
                    <span>PDF</span> Foundry
                </a>
                <div className="desktop-nav">
                    <a
                        href={isHome ? "#home" : "/"}
                        onClick={(e) => handleNavClick(e, isHome ? "#home" : "/")}
                    >
                        Home
                    </a>
                    <details>
                        <summary>
                            Tools <i>⌄</i>
                        </summary>
                        <div className="tool-menu">
                            {NAV_TOOLS.map((tool) => (
                                <a
                                    key={tool.slug}
                                    href={tool.href}
                                    onClick={(e) => handleNavClick(e, tool.href)}
                                >
                                    {tool.name}
                                </a>
                            ))}
                        </div>
                    </details>
                    <a
                        href={isHome ? "#about" : "/#about"}
                        onClick={(e) => handleNavClick(e, isHome ? "#about" : "/#about")}
                    >
                        About
                    </a>
                    <a
                        href={isHome ? "#contact" : "/#contact"}
                        onClick={(e) => handleNavClick(e, isHome ? "#contact" : "/#contact")}
                    >
                        Contact
                    </a>
                </div>
                <details className="mobile-nav">
                    <summary aria-label="Open navigation">Menu</summary>
                    <div>
                        {["Home", "Tools", "About", "Contact"].map((item) => {
                            const target = isHome ? `#${item.toLowerCase()}` : `/#${item.toLowerCase()}`
                            return (
                                <a
                                    key={item}
                                    href={target}
                                    onClick={(e) => handleNavClick(e, target)}
                                >
                                    {item}
                                </a>
                            )
                        })}
                        {NAV_TOOLS.map((tool) => (
                            <a
                                key={tool.slug}
                                href={tool.href}
                                onClick={(e) => handleNavClick(e, tool.href)}
                            >
                                {tool.name}
                            </a>
                        ))}
                    </div>
                </details>
            </nav>
        </header>
    )
}

