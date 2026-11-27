import { useEffect, useState, lazy, Suspense, type CSSProperties } from "react"
import { Switch, Route } from "wouter"
import GlassFolder, { type FolderFile } from "../components/ui/glass-folder-cards"
import { Footer } from "../components/layout/Footer"
import { Navbar } from "../components/layout/Navbar"

const CompressPdfPage = lazy(() =>
  import("./pages/CompressPdfPage").then((m) => ({ default: m.CompressPdfPage }))
)

const MergePdfPage = lazy(() =>
  import("./pages/MergePdfPage").then((m) => ({ default: m.MergePdfPage }))
)

const SplitPdfPage = lazy(() =>
  import("./pages/SplitPdfPage").then((m) => ({ default: m.SplitPdfPage }))
)

const PdfToImagePage = lazy(() =>
  import("./pages/PdfToImagePage").then((m) => ({ default: m.PdfToImagePage }))
)

const ImageToPdfPage = lazy(() =>
  import("./pages/ImageToPdfPage").then((m) => ({ default: m.ImageToPdfPage }))
)

const PdfToWordPage = lazy(() =>
  import("./pages/PdfToWordPage").then((m) => ({ default: m.PdfToWordPage }))
)

const WordToPdfPage = lazy(() =>
  import("./pages/WordToPdfPage").then((m) => ({ default: m.WordToPdfPage }))
)

type Tool = { name: string; slug: string; art: "aurora" | "ember" | "dusk" | "glacier" | "verdant"; tone?: "light" | "dark"; features: FolderFile[] }

const tools: Tool[] = [
  { name: "PDF Compressor", slug: "pdf-compressor", art: "glacier", features: [{ name: "Choose a PDF", meta: "Compress a file", href: "/compress-pdf" }, { name: "Quality options", meta: "Balanced output", href: "/compress-pdf" }] },
  { name: "PDF Merger", slug: "pdf-merger", art: "aurora", features: [{ name: "Add PDF files", meta: "Combine documents", href: "/merge-pdf" }, { name: "Arrange pages", meta: "Set your order", href: "/merge-pdf" }] },
  { name: "PDF Splitter", slug: "pdf-splitter", art: "dusk", features: [{ name: "Select pages", meta: "Split precisely", href: "/split-pdf" }, { name: "Create ranges", meta: "1–3, 5–8", href: "/split-pdf" }] },
  { name: "PDF to Image", slug: "pdf-to-image", art: "verdant", features: [{ name: "Export pages", meta: "PNG or JPG", href: "/pdf-to-image" }, { name: "Choose resolution", meta: "For screen or print", href: "/pdf-to-image" }] },
  { name: "Image to PDF", slug: "image-to-pdf", art: "aurora", features: [{ name: "Add images", meta: "JPG, PNG, WebP", href: "/image-to-pdf" }, { name: "Set layout", meta: "Page size & margins", href: "/image-to-pdf" }] },
  { name: "PDF to Word", slug: "pdf-to-word", art: "ember", features: [{ name: "Upload PDF", meta: "Convert to .docx", href: "/pdf-to-word" }, { name: "Download Word", meta: "Editable output", href: "/pdf-to-word" }] },
  { name: "Word to PDF", slug: "word-to-pdf", art: "glacier", features: [{ name: "Upload Word", meta: "Convert .docx", href: "/word-to-pdf" }, { name: "Download PDF", meta: "Ready to share", href: "/word-to-pdf" }] },
  { name: "PDF Protector", slug: "pdf-protector", art: "verdant", features: [{ name: "Add password", meta: "Protect access", href: "/tools/pdf-protector" }, { name: "Set permissions", meta: "Control sharing", href: "/tools/pdf-protector" }] },
]

function HomePage() {
  const [entrancePhase, setEntrancePhase] = useState<"active" | "exiting" | "done">("active")
  const [heroState, setHeroState] = useState<"idle" | "revealing" | "revealed">("idle")

  useEffect(() => {
    const handleHash = () => {
      if (window.location.hash) {
        const id = window.location.hash.replace("#", "")
        const el = document.getElementById(id)
        if (el) {
          setTimeout(() => {
            el.scrollIntoView({ behavior: "smooth" })
          }, 80)
        }
      }
    }
    handleHash()
    window.addEventListener("hashchange", handleHash)
    return () => window.removeEventListener("hashchange", handleHash)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.classList.add("motion-ready")

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (prefersReducedMotion) {
      setEntrancePhase("done")
      setHeroState("revealed")
    } else {
      // 1. Entrance reveal runs for ~1.9s, then exits smoothly over 450ms
      const exitTimer = window.setTimeout(() => {
        setEntrancePhase("exiting")
      }, 1900)

      // 2. Entrance screen completes and unmounts at 2350ms; Hero Staggered Strip Reveal begins immediately in full view
      const startHeroRevealTimer = window.setTimeout(() => {
        setEntrancePhase("done")
        setHeroState("revealing")
      }, 2350)

      // 3. Hero reveal completes all strip and content animations; transitions to permanent static resting state
      const heroRevealedTimer = window.setTimeout(() => {
        setHeroState("revealed")
      }, 4400)

      return () => {
        window.clearTimeout(exitTimer)
        window.clearTimeout(startHeroRevealTimer)
        window.clearTimeout(heroRevealedTimer)
      }
    }
  }, [])

  useEffect(() => {
    const revealTargets = document.querySelectorAll<HTMLElement>("[data-reveal]")
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add("is-visible")),
      { threshold: 0.12 },
    )
    revealTargets.forEach((target) => observer.observe(target))
    return () => observer.disconnect()
  }, [])

  return <>
    {entrancePhase !== "done" && (
      <div
        className={`intro-loader ${entrancePhase === "exiting" ? "is-exiting" : ""}`}
        aria-hidden="true"
      >
        <div className="loader-ambient" />
        <div className="loader-vignette" />
        <div className="loader-composition">
          <div className="loader-mark">
            <span className="loader-badge">PDF</span>
            <i className="loader-diamond" />
          </div>
          <div className="loader-brand-title">FOUNDRY</div>
        </div>
      </div>
    )}
    <Navbar />
    <main className="page-main">
      {/* ====================================================================
          PAIR 1: SECTION 1 (Hero) + SECTION 2 (PDF Tools)
          Hero sits at top with signature Staggered Strip Reveal.
          Tools applies stacking scroll: moves upward and covers Hero.
          ==================================================================== */}
      <div className="stack-group stack-group--hero-tools">
        {/* SECTION 1 — HERO: Normal scrolling origin, pinned for incoming Tools */}
        <section
          className={`hero hero--pinned ${heroState === "revealing" ? "hero--revealing" : ""} ${heroState === "revealed" ? "hero--revealed" : ""}`}
          id="home"
        >
          {/* Hero Signature Animation: Staggered Vertical Strip Reveal */}
          <div className="hero-strips" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <div key={i} className="hero-strip" style={{ "--strip-i": i } as CSSProperties}>
                <div className="hero-strip__inner" />
              </div>
            ))}
          </div>
          <div className="hero-grid-lines" aria-hidden="true" />
          <div className="page-shell hero-grid">
            <div className="hero-content">
              <p className="eyebrow">Free PDF tools, neatly organised</p>
              <h1><span>Make every</span><span>PDF move</span><span>matter.</span></h1>
              <p className="hero-copy">A focused set of free tools for the document work that needs to be done now: combine pages, shrink a file, convert formats or add protection.</p>
              <div className="hero-actions">
                <a className="button" href="#tools">Explore all tools <span>↓</span></a>
                <a className="text-link" href="#how-it-works">See the flow <span>→</span></a>
              </div>
            </div>
            <div className="hero-note">
              <span className="note-mark">PDF / 01</span>
              <p>One clear action per tool. Nothing between your file and the result.</p>
              <div className="hero-metrics">
                <span><b>8</b> practical tools</span>
                <span><b>0</b> account steps</span>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2 — PDF TOOLS: Stacking scroll effect, covers Hero */}
        <section className="tools-section tools-section--stack" id="tools" data-reveal>
          <div className="page-shell">
            <div className="section-intro">
              <p className="eyebrow">The toolkit</p>
              <h2>Open a folder to see what it does.</h2>
              <p>Eight specific tools, each prepared for one straightforward document task.</p>
            </div>
            <div className="folder-grid">
              {tools.map((tool, index) => (
                <div className="folder-card" key={tool.slug} style={{ "--reveal-delay": `${index * 50}ms` } as CSSProperties}>
                  <GlassFolder
                    label={tool.name}
                    meta="Ready when you are"
                    art={tool.art}
                    tone={tool.tone ?? "light"}
                    seed={index + 7}
                    files={tool.features}
                    action="more"
                    menu={[
                      { label: "Open tool", onSelect: () => { window.location.href = tool.slug === "pdf-compressor" ? "/compress-pdf" : tool.slug === "pdf-merger" ? "/merge-pdf" : tool.slug === "pdf-splitter" ? "/split-pdf" : tool.slug === "pdf-to-image" ? "/pdf-to-image" : tool.slug === "image-to-pdf" ? "/image-to-pdf" : tool.slug === "pdf-to-word" ? "/pdf-to-word" : tool.slug === "word-to-pdf" ? "/word-to-pdf" : `/tools/${tool.slug}` } },
                      { label: "View how it works", onSelect: () => document.getElementById("how-it-works")?.scrollIntoView() }
                    ]}
                    width={272}
                    appearDelay={index * 45}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* ====================================================================
          PAIR 2: SECTION 3 (How It Works) + SECTION 4 (Privacy)
          How It Works enters with normal smooth scrolling (no stacking over Tools).
          Privacy applies stacking scroll: moves upward and covers How It Works.
          ==================================================================== */}
      <div className="stack-group stack-group--how-privacy">
        {/* SECTION 3 — HOW IT WORKS: Normal smooth scrolling entrance, pinned for Privacy */}
        <section id="how-it-works" className="how-section how-section--pinned" data-reveal>
          <div className="page-shell">
            <div className="section-heading">
              <div>
                <p className="eyebrow">A simple flow</p>
                <h2>Three steps. One finished file.</h2>
              </div>
              <p>Each tool keeps the next action obvious, from choosing a task to saving the result.</p>
            </div>
            <div className="steps">
              {[
                ["01", "Choose a PDF tool", "Pick the task that matches the outcome you need—compress, merge, convert or protect."],
                ["02", "Add your file", "Upload the document and set only the options that matter for that particular task."],
                ["03", "Download the result", "Review the finished output and save it directly to your device."]
              ].map(([number, title, copy]) => (
                <article key={number}>
                  <span>{number}</span>
                  <div className="step-rule" />
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4 — PRIVACY: Stacking scroll effect, covers How It Works */}
        <section className="privacy-section privacy-section--stack" id="privacy" data-reveal>
          <div className="page-shell privacy-grid">
            <div>
              <p className="eyebrow">Privacy, plainly stated</p>
              <h2>Your file is here for a job, not a profile.</h2>
              <p className="privacy-copy">PDF Foundry is designed around a simple principle: process the file you provide for the action you ask for, then clear temporary processing files afterwards.</p>
            </div>
            <div className="privacy-points">
              <p><b>No login required.</b> Start with the file and tool you need.</p>
              <p><b>Task-focused processing.</b> Files are used only to complete the requested action.</p>
              <p><b>Temporary files are cleared.</b> Processing files are automatically deleted after processing.</p>
            </div>
          </div>
        </section>
      </div>

      {/* ====================================================================
          SECTION 5 — ABOUT: Normal smooth scrolling (no stacking effect)
          ==================================================================== */}
      <section className="about-section about-section--normal" id="about" data-reveal>
        <div className="page-shell about-grid">
          <div>
            <p className="eyebrow">About PDF Foundry</p>
            <p className="about-mark">PDF<span>F</span></p>
          </div>
          <div>
            <h2>Good document tools should be easy to trust.</h2>
            <p>PDF Foundry is being built for the small, frequent moments: preparing a file for email, joining pages before a meeting, or making a document easier to share. The aim is to keep the work clear, free and respectful of your time.</p>
            <div className="about-details">
              <span><b>Focused</b> on useful PDF tasks</span>
              <span><b>Free</b> to start without an account</span>
              <span><b>Clear</b> about what each tool does</span>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 6 — FOOTER: Premium 3D Depth Reveal animation
          ==================================================================== */}
      <Footer basePath="/" />
    </main>
  </>
}

export default function App() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#FFFCFC" }} />}>
      <Switch>
        <Route path="/compress-pdf" component={CompressPdfPage} />
        <Route path="/merge-pdf" component={MergePdfPage} />
        <Route path="/split-pdf" component={SplitPdfPage} />
        <Route path="/pdf-to-image" component={PdfToImagePage} />
        <Route path="/image-to-pdf" component={ImageToPdfPage} />
        <Route path="/pdf-to-word" component={PdfToWordPage} />
        <Route path="/word-to-pdf" component={WordToPdfPage} />
        <Route component={HomePage} />
      </Switch>
    </Suspense>
  )
}
