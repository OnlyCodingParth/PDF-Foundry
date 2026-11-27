# Free PDF Tools Website: UI/UX and Architecture Blueprint

Nov 14, 2026 · @parth

Run four tools entirely in the browser and four on a stateless FastAPI server, with no database and files held in RAM-backed temporary storage for minutes at most.

## 1. Design direction

Go for a calm, document-first look: lots of white space, one confident accent colour, and tool cards that carry the whole product. iLovePDF and Smallpdf both rely on a colour-per-tool system; keep the idea of identifying tools quickly, but do it with small tinted icon tiles rather than full colour blocks, so the page does not look like a rainbow.

| Element | Recommendation | Why |
| --- | --- | --- |
| Palette | Primary indigo `#4F46E5`, hover `#4338CA`; text `#0F172A`; muted text `#64748B`; page `#F8FAFC`; cards `#FFFFFF`; border `#E2E8F0`; success `#16A34A`; error `#DC2626`; warning `#D97706` | Indigo reads as trustworthy and is not the red of iLovePDF or the coral of Smallpdf, so the identity is original. Text on white passes WCAG AA contrast. |
| Tool accents | Eight soft tints (e.g. rose, amber, emerald, sky, violet, teal, orange, slate) used only as 10% backgrounds behind each tool icon | Fast recognition without visual noise |
| Typography | Inter (variable) for UI and body; optionally Plus Jakarta Sans for the hero heading only. Scale: 14 / 16 / 18 / 24 / 32 / 48 px, line height 1.5 body and 1.15 headings | Inter is highly legible at small sizes and free to self-host, which also avoids a third-party font request |
| Spacing | 4 px base unit; use 4, 8, 12, 16, 24, 32, 48, 64, 96. Section padding 80 px desktop, 48 px mobile. Content max width 1200 px | A strict scale is the single biggest cure for the generic AI-generated look |
| Border radius | 8 px inputs and buttons, 12 px cards, 16 px upload dropzone and modals, full pill for badges only | One consistent family of radii |
| Cards | White, 1 px border, no shadow at rest; on hover lift 2 px with a soft shadow `0 8px 24px rgba(15,23,42,.08)` and the border turns indigo | Keeps the page flat and quiet, with feedback only where the user is about to act |
| Icons | Lucide (MIT licence, consistent 1.5 px stroke, tree-shakeable in React) | One coherent set; avoid mixing icon packs |
| Buttons | Primary: solid indigo, white text, 44 px high. Secondary: white with border. Destructive: text-only red. Disabled: 40% opacity with a tooltip saying why | 44 px meets touch-target guidance on mobile |
| Navigation | Sticky top bar, 64 px high, translucent white with blur. On mobile a hamburger opens a full-height sheet. "All Tools" opens a mega-menu grouped as Organise (Merge, Split), Optimise (Compress), Convert to PDF (Image to PDF, Word to PDF), Convert from PDF (PDF to Image, PDF to Word), Secure (Protect) | Grouping by intent helps first-time users find the right tool |
| Motion | 150 to 200 ms ease-out for hover and focus; a determinate progress bar; a short check-mark draw on success; page content fades in once. Respect `prefers-reduced-motion` | Motion explains state changes and nothing else |

**What to avoid:** purple-to-blue gradient heroes, floating 3D blobs, glassmorphism on cards, emoji as icons, and stock illustrations of people with laptops. If the hero needs a visual, use a real product mock-up: a stylised dropzone with a file card inside it.

## 2. Homepage layout

The homepage has one job: get a visitor into a tool within five seconds. So the tool grid sits directly under the hero, and everything that reassures or explains comes after.

| # | Section | Content | Layout notes |
| --- | --- | --- | --- |
| 1 | Navbar | Logo (wordmark plus a small folded-page mark), Home, All Tools (mega-menu), About, Contact | Sticky, 64 px. Right side: a plain text link "Privacy" rather than a sign-in button, because there are no accounts |
| 2 | Hero | H1: "Every PDF tool you need. Free, private, no sign-up." Sub-line: one sentence on files being processed temporarily and deleted. Primary button "Choose a tool" scrolls to the grid. Secondary text link "How your files are handled" | Left-aligned text on desktop, a mock dropzone card on the right. Centred and stacked on mobile. Below it, a slim trust strip: Free forever, No registration, Files auto-deleted, Works on any device |
| 3 | Popular PDF Tools | Eight cards in a 4 by 2 grid (2 by 4 on tablet, 1 column on mobile). Each: tinted icon tile, tool name, one-line benefit, and a small tag showing where it runs ("In your browser" or "Secure server") | Whole card is the link. Order by likely demand: Compress, Merge, Split, PDF to Word, Word to PDF, PDF to Image, Image to PDF, Protect |
| 4 | How It Works | Three steps: Upload, Process, Download, each with a number, a short line, and a small icon | Horizontal on desktop with thin connectors, vertical on mobile |
| 5 | Why Choose Us | Four items: Free, Secure, Fast, No registration | 2 by 2 grid of plain text blocks with icons; no cards, to vary the rhythm against section 3 |
| 6 | All PDF Tools | Directory grouped by intent (Organise, Optimise, Convert to PDF, Convert from PDF, Secure) with a one-line description each | Compact list style, clearly different from the large cards above; doubles as an SEO-friendly internal-link block |
| 7 | Security and Privacy | Plain-language explanation: which tools never leave your device, how server files are held in memory or temporary storage, deleted right after download, and swept within minutes if abandoned | Dark slate background to mark it as the trust section; a four-step mini timeline (Upload, Process, Download, Deleted) |
| 8 | FAQ | 8 to 10 questions as an accordion: Is it really free? Are my files stored? Is there a size limit? Will Word formatting be perfect? Can I protect a PDF with a password and is it strong? What happens if processing fails? | Accordion with proper `aria-expanded`; first item open |
| 9 | Footer | About, Privacy Policy, Terms, Contact, plus a one-line deletion promise | Four columns on desktop, stacked on mobile |

**Additions that earn their place:**

- **A limits and honesty note** under the tool grid or in the FAQ: file size limits, and that PDF to Word cannot always preserve layout exactly. Stating this up front builds trust and reduces support email.
- **A final call-to-action band** above the footer ("Ready? Pick a tool") for visitors who scroll to the bottom.
- **Per-tool landing content** on each tool page (a short "how to use" and tool-specific FAQ). This is where most search traffic will arrive, not the homepage.

Not recommended for now: pricing section, testimonials, blog, language switcher, dark mode. None of them adds value to a free utility at launch.

## 3. Tool page layouts

All eight pages share one skeleton so users learn it once, but the middle of the page (the options panel and the previews) is different for each tool.

### Shared skeleton

1. **Header block:** breadcrumb (Home / All Tools / Tool), H1 with the tool name, one-sentence description, and a small badge: "Runs in your browser" or "Processed on our server, deleted after download".
2. **Empty state:** one large dropzone (16 px radius, dashed border) with an icon, "Drag and drop your file here", a "Browse files" button, and the accepted formats and size limit in small text. Paste and mobile camera/gallery pickers work too where relevant.
3. **Working state (desktop):** two columns. Left, the file previews. Right, a sticky options panel with the primary action button at its bottom. **On mobile:** one column, with the primary button fixed to the bottom of the screen.
4. **Processing state:** the options panel is locked, a progress bar replaces the button, and a Cancel link stays available.
5. **Result state:** a success card with the output name and size, a large Download button, "Start over" and, where it makes sense, "Use this file in another tool" (for example, Compress then Protect), which hands the file over in browser memory without re-uploading.
6. **Below the fold:** a short how-to (three steps), tool-specific FAQ, and links to related tools.

### Tool-specific layouts

**1. PDF Compressor (server)**

- Single file. Left: first-page thumbnail, file name, size, page count.
- Options: three presets as radio cards: *Light* (best quality, small saving), *Recommended* (balanced), *Strong* (smallest, visible quality loss). Show the approximate image resolution of each (for example 150 dpi for Recommended). An "Advanced" disclosure can expose a quality slider later.
- Result: original size, new size, percentage saved, and a mini bar comparing the two. If the saving is under about 3%, say the file is already well optimised and offer to download the original unchanged instead of showing a misleading success.

**2. PDF Merger (browser)**

- Multiple files. A sortable list or thumbnail grid, each card showing first-page thumbnail, name, size, page count, a drag handle, and a remove button. Also keyboard-accessible "Move up / Move down" buttons, because drag and drop alone fails accessibility.
- Controls: "Add more files", "Sort A to Z", output file name. Primary button reads "Merge 3 files" and updates with the count. Needs at least two files.
- Password-protected inputs are flagged on their card with a prompt to unlock or remove them.

**3. PDF Splitter (browser)**

- Single file shown as a grid of page thumbnails with page numbers.
- A segmented control chooses the mode: *Select pages* (click thumbnails), *Page ranges* (text such as `1-3, 5, 8-10`, validated live with the pages highlighted), *Every N pages*, *Extract every page*.
- Output choice: one combined PDF of the selection, or separate PDFs in a ZIP.

**4. PDF to Image (browser)**

- Single file, page thumbnails with checkboxes (All selected by default).
- Options: format (PNG for sharp text, JPG for smaller files), resolution (72, 150, 300 dpi, with 150 as default), JPG quality slider when relevant.
- Result: image gallery, per-image download, and "Download all as ZIP". Show an estimated total size before running; very large pages at 300 dpi are capped with a message.

**5. Image to PDF (browser)**

- Multiple images (JPG, PNG, WebP). Reorderable thumbnail grid with rotate-90 and remove buttons per image.
- Options: page size (A4, US Letter, *Fit to image*), orientation (auto, portrait, landscape), margin (none, small, large), and image fit (fit within page or fill). Live preview of one page.
- Primary button: "Create PDF from 5 images".

**6. PDF to Word (server)**

- Single file with a first-page thumbnail. Few options, because the less the user has to decide the better.
- A notice is shown **before** conversion: "Layout is reproduced as closely as possible but may differ, especially for complex tables and scanned pages." If the PDF has no selectable text, say it is a scan and that this tool cannot read text from images (see the OCR note in the decisions section).
- Progress is staged text ("Reading pages", "Rebuilding layout", "Writing .docx") rather than a fake percentage. Result gives a .docx download.

**7. Word to PDF (server)**

- Accepts .docx (and optionally .doc, .odt, .rtf). Shows file name, size, and a plain file-type icon, since a Word thumbnail would require converting it first.
- Notice: fonts not installed on the server are substituted, which can shift line breaks. Result card shows page count and a first-page preview of the generated PDF so the user can check before downloading.

**8. PDF Protector (server at launch)**

- Single file. Fields: password and confirm password with a show/hide toggle and a strength meter. Optional permission checkboxes: block printing, block copying, block editing.
- Clear warnings in the panel: "We cannot recover this password. If you lose it, the file cannot be opened." and "Permission restrictions are respected by most viewers but are not a strong protection; the password is."
- Result: download of the encrypted PDF. Offer an optional "Verify" step that re-opens the output with the password in memory to prove it works.

## 4. Component hierarchy and project structure

The key structural idea is a **tool registry**: one file describing the eight tools (slug, name, description, icon, group, where it runs, accepted types, size limit). The navbar mega-menu, homepage cards, tools directory, routes and page metadata are all generated from it, so adding or changing a tool is a one-place edit and the eight pages cannot drift apart.

A second idea is a **tool runner state machine** in one hook, used by every tool page: `idle → ready → processing → success`, with `error` and `reset` reachable from the middle states. Each tool supplies only its own options and its own `run()` function, either a browser engine or an API call.

```text
App
├─ Layout
│  ├─ Navbar (Logo, NavLinks, ToolsMegaMenu, MobileSheet)
│  └─ Footer
├─ HomePage
│  ├─ Hero (HeroCopy, MockDropzone, TrustStrip)
│  ├─ PopularTools (ToolCard x 8)
│  ├─ HowItWorks (StepItem x 3)
│  ├─ WhyChooseUs (FeatureItem x 4)
│  ├─ ToolsDirectory (ToolGroup, ToolLink)
│  ├─ PrivacySection (DeletionTimeline)
│  └─ Faq (AccordionItem)
├─ ToolPage  (generic, receives a tool config)
│  ├─ ToolHeader (Breadcrumb, Title, PrivacyBadge)
│  ├─ Dropzone
│  ├─ Workspace
│  │  ├─ FilePreview (FileCard / ThumbnailGrid / SortableList)
│  │  └─ OptionsPanel  (tool-specific controls)
│  ├─ ActionBar (PrimaryButton, ProgressBar, CancelLink)
│  ├─ ResultCard (SizeComparison, DownloadButton, StartOver, ChainToTool)
│  ├─ ErrorAlert
│  └─ ToolFaq
├─ AllToolsPage
├─ AboutPage, ContactPage, PrivacyPage, TermsPage
└─ NotFoundPage
```

**Frontend folders**

```text
frontend/
├─ index.html
├─ vite.config.js            # worker support, chunk splitting
├─ tailwind.config.js        # design tokens: colours, radius, spacing, font
└─ src/
   ├─ main.jsx
   ├─ app/                   # App.jsx, router.jsx
   ├─ config/tools.js        # the tool registry
   ├─ components/
   │  ├─ ui/                 # Button, Card, Badge, Alert, Accordion, ProgressBar, Modal
   │  ├─ layout/             # Navbar, MegaMenu, Footer, Container
   │  └─ upload/             # Dropzone, FileCard, ThumbnailGrid, SortableList
   ├─ features/
   │  ├─ tool-shell/         # ToolPage, ToolHeader, ActionBar, ResultCard
   │  └─ tools/
   │     ├─ compress/        # Options.jsx, run.js (API call)
   │     ├─ merge/           # Options.jsx, run.js (browser engine)
   │     ├─ split/  pdf-to-image/  image-to-pdf/
   │     └─ pdf-to-word/  word-to-pdf/  protect/
   ├─ engines/               # pure browser PDF logic, run inside Web Workers
   │  ├─ merge.worker.js  split.worker.js
   │  ├─ render.worker.js   # pdf.js page rendering
   │  └─ imageToPdf.worker.js
   ├─ hooks/                 # useToolRunner, useFileQueue, useObjectUrl
   ├─ services/api.js        # fetch wrapper with upload progress and abort
   ├─ lib/                   # validateFile, parseRanges, formatBytes, zip
   └─ pages/                 # Home, AllTools, About, Contact, Privacy, Terms
```

**Backend folders**

```text
backend/
├─ Dockerfile                # python, ghostscript, libreoffice, qpdf, fonts
└─ app/
   ├─ main.py                # FastAPI app, middleware, startup cleanup
   ├─ config.py              # limits and TTLs from environment variables
   ├─ routers/               # compress.py, pdf_to_word.py, word_to_pdf.py, protect.py, jobs.py
   ├─ services/              # ghostscript.py, converter.py, libreoffice.py, encrypt.py
   ├─ core/
   │  ├─ tempstore.py        # per-job directory in RAM-backed storage, create / delete
   │  ├─ sweeper.py          # background expiry task
   │  ├─ validation.py       # extension, MIME, magic bytes, structure checks
   │  ├─ limits.py           # size, page count, concurrency semaphores, timeouts
   │  ├─ sandbox.py          # subprocess wrapper with timeout and resource limits
   │  └─ safe_logging.py     # logs job id, tool, size, duration, result only
   └─ tests/
```

JavaScript is workable as you specified. One suggestion: TypeScript pays for itself here, because the code passes many file objects, byte arrays and state shapes around, and typos in those are the commonest bug. It is optional and can be added later without redesign.

## 5. Technology evaluation

Your proposed stack is sound. The main change I recommend is a **hybrid split**: do in the browser whatever a browser can do well, because those files then never reach your server at all. That is the strongest possible privacy guarantee, it costs you no server capacity for half the tools, and it makes the no-database requirement trivial for them.

### Where each tool should run

| Tool | Runs in | Engine | Why |
| --- | --- | --- | --- |
| PDF Merger | Browser | pdf-lib in a Web Worker | Copying pages between documents is exactly what pdf-lib does well |
| PDF Splitter | Browser | pdf-lib; pdf.js for thumbnails | Same reason; page thumbnails need a renderer |
| Image to PDF | Browser | pdf-lib (embeds JPG and PNG natively); canvas converts WebP first | Simple and fast; no server needed |
| PDF to Image | Browser | pdf.js renders to canvas, exported as PNG or JPG; fflate builds the ZIP | pdf.js is the reference browser renderer |
| PDF Compressor | Server | Ghostscript (images downsampled and recompressed) | Browser-only compression is weak: it can rebuild structure but cannot reliably re-encode embedded images |
| PDF to Word | Server | pdf2docx (best open-source layout recovery); LibreOffice import as a fallback | Needs layout analysis; not feasible in the browser |
| Word to PDF | Server | LibreOffice headless | The only free engine with good Word rendering |
| PDF Protector | Server (in memory) | pikepdf (qpdf) with AES-256, or pypdf | pdf-lib cannot encrypt. A browser option exists later via a qpdf WebAssembly build |

That gives **four browser tools and four server tools**. Only the server tools need the temporary-storage design in the next section.

### Library suitability

| Library | Licence | Good for | Verdict |
| --- | --- | --- | --- |
| React, Vite, Tailwind | MIT | The whole UI | Suitable. One caveat: a client-rendered app is weak for search engines, and a tools site lives on search traffic. Pre-render the homepage and tool pages at build time (for example with a Vite static-generation plugin) so each has real HTML and its own title and description |
| FastAPI | MIT | Upload endpoints, validation, streaming downloads | Suitable. Run blocking work (Ghostscript, LibreOffice) as subprocesses or in a thread pool so the event loop stays free |
| pdf-lib (browser) | MIT | Merge, split, embed images | Suitable. The original package is rarely updated; the maintained fork `@cantoo/pdf-lib` is a drop-in choice |
| pdf.js (browser) | Apache 2.0 | Rendering pages | Suitable, and must run in its own worker |
| pypdf | BSD | Merge, split, metadata, basic encryption | Suitable as a pure-Python server fallback and for validation |
| pikepdf | MPL 2.0 | Robust encryption, repair, structure checks | Recommended for the Protector |
| Pillow | HPND (permissive) | Image decoding and checks on the server | Little needed in this design, since images are handled in the browser; useful for guarding against decompression bombs |
| PyMuPDF | **AGPL 3.0** or paid commercial licence | Excellent rendering and optimisation | Technically excellent but see the warning below |
| Ghostscript | **AGPL 3.0** or paid commercial licence | Best practical PDF compression | Recommended, called as a separate command-line process |
| LibreOffice | MPL 2.0 | Word to PDF | Suitable. Install the fonts you want matched (for example Liberation, Carlito, Caladea as metric-compatible substitutes for Arial, Calibri, Cambria) |
| pdf2docx | GPL 3.0, built on PyMuPDF | PDF to Word | Best free option, with the same licensing consequence as PyMuPDF |

**Licensing warning, worth deciding before you write code.** PyMuPDF and Ghostscript are AGPL. The AGPL is aimed at network services like yours: if your backend links PyMuPDF as a Python library, the usual reading is that your backend code is then covered too, and you would have to offer its source to every user of the site. Ghostscript called as a separate, unmodified program is treated more leniently, but you still have obligations around it. Your realistic options are: publish the backend as open source, buy commercial licences from Artifex, or keep PyMuPDF out and use pikepdf, pypdf and pdfium-based rendering instead. I am not a lawyer, so confirm the details with one before launch if the site is commercial.

**Honest limits:** Compression results depend on the file: a scanned or photo-heavy PDF may shrink 50 to 80%, while a text-only PDF may barely change. Word conversion in either direction cannot guarantee identical formatting, and scanned PDFs have no text to convert without OCR. The site copy should say so plainly.

## 6. Temporary storage and automatic deletion

Four tools never upload anything. The other four keep a file in RAM-backed temporary storage, one folder per job, and always leave through one of three exits.

&#91;embedded content: server-side file lifecycle · 4 stages, 3 exits\]

The job folder is deleted by whichever comes first: the download finishes, processing fails, or the sweeper finds it expired.

**How to build it with no database**

1. **A job is a random folder.** Create a folder named with a 256-bit random ID (`secrets.token_urlsafe(32)`) under a RAM-backed mount (`/dev/shm`, or a Docker `tmpfs` mount with a size cap such as 2 GB). The user's file name is never used on disk; the input is saved as `input.pdf` or `input.docx`. Because it is RAM, a reboot wipes everything, and the cap stops one burst of uploads from exhausting the host.
2. **Job state lives in process memory.** A plain Python dictionary maps the token to status, expiry time, output path and the sanitised download name. Run one worker process per container so the dictionary is the single source of truth. This is a cache, not a database: it vanishes on restart, and the startup wipe makes sure no folder outlives it.
3. **Delete the original as soon as the result exists.** Only the output waits for download, which halves the time any uploaded content is on the server.
4. **Downloads delete after streaming.** The download endpoint streams the file and removes the folder in a background task once the stream ends. The token is single use and stops working after that.
5. **Three safety nets.** (a) A `try/finally` around every job removes the folder on error or timeout, after killing the subprocess. (b) A sweeper task runs every 60 seconds and removes any job past its expiry (10 minutes after the result is ready, 20 minutes absolute from upload). It also deletes orphan folders that are not in the dictionary. (c) The whole temp root is wiped at startup.
6. **Never leave a trail.** No public or static route to the folder. Logs record job ID, tool, size, duration and outcome only; log the type of an exception, not its message, because library errors can quote file contents or paths. Redact tokens from access logs.
7. **Tell the user, and let them act.** The result card shows a live countdown ("This file will be deleted in 9:41") and a "Delete now" button that calls a delete endpoint. Add a one-line deletion promise next to every upload area, and the same text in the privacy page.

**Browser-side files.** They exist only as in-memory objects while the tab is open. Never write them to localStorage, IndexedDB or a service-worker cache; revoke every download URL when the user starts over or leaves the page.

**What "deleted" can honestly mean.** You can guarantee your server removes its copies on the schedule above. You cannot control the copy the user downloaded, or what a CDN or load balancer in front of you might buffer, so mark API responses `no-store` and tell your host not to cache them. Deleted RAM pages are released, not forensically wiped, which is appropriate for this threat model; do not market it as "military-grade" erasure.

## 7. User journeys

Every tool follows one path, and every failure has a way back: a rejected file returns to the dropzone, a cancelled run returns to the options, and a failed run offers retry or a fresh start.

&#91;embedded content: shared user journey · 2 decisions, 3 loops back\]

The path is identical for browser and server tools; only the Processing step differs. In the browser it is a local progress bar with no upload. On the server it is first a real upload progress bar and then named processing stages.

**The ten interface states, and what each must do**

| State | What the user sees | Accessibility and detail |
| --- | --- | --- |
| 1. Initial empty | Dropzone, "Browse files" button, accepted formats and size limit, privacy badge | The dropzone is a real button, reachable and activatable by keyboard; drag and drop is an extra, not the only way in |
| 2. File upload | Dropzone highlights while a file is dragged over; the file appears at once as a card with a small spinner while it is read | On the server tools a real upload percentage appears here |
| 3. Validation error | Plain-language message under the dropzone: "This is a Word file. Choose a PDF, or use Word to PDF." The file is not added | Message linked to the dropzone with `aria-describedby` and announced politely; colour is never the only signal (icon plus text) |
| 4. Uploaded file preview | First-page thumbnail, name, size, page count; for multi-file tools a reorderable grid | Reorder works with buttons and keyboard as well as dragging |
| 5. Options | Tool-specific controls with sensible defaults, so one click is enough for most users | Labels on every control; the primary button names the action ("Compress PDF", "Merge 3 files") |
| 6. Processing | Options locked; the button becomes a progress area with a Cancel link | Progress bar uses `role="progressbar"` with value; a polite live region announces stage changes |
| 7. Progress indicator | Percentage where it is real, named stages and elapsed time where it is not | Never show a fake percentage |
| 8. Success | Check mark, output name and size, size comparison where relevant | Focus moves to the success heading; result announced to screen readers |
| 9. Download | Large Download button, "Delete now" and the deletion countdown on server tools, "Use in another tool" | Download is a normal link or button, so it works with keyboard and with the browser's own download manager |
| 10. Failed processing | Specific message ("This PDF is damaged", "Took too long, try a smaller file") with Retry and Start over | Never a generic "Something went wrong"; the server has already deleted the file, and the message says so |
| Removal and reset | A remove icon on each file card, and a "Start over" button that clears files, options and results and returns to state 1 | Confirm only when it would discard a finished result the user has not downloaded |

Support `prefers-reduced-motion`, visible focus rings on every control, and a minimum 44 px touch target on mobile.

## 8. Security, limits and performance

Start with conservative limits and raise them once you have seen real memory use. The numbers below are starting points, held in one config file or environment variables so they can change without a code edit.

| Tool | Accepted formats | Max file size | Other caps | Server timeout |
| --- | --- | --- | --- | --- |
| PDF Compressor | PDF | 50 MB | 500 pages | 120 s |
| PDF to Word | PDF | 25 MB | 100 pages | 180 s |
| Word to PDF | DOCX (add DOC, ODT, RTF later) | 25 MB | none | 90 s |
| PDF Protector | PDF | 50 MB | 500 pages | 30 s |
| PDF Merger (browser) | PDF | 100 MB each | 30 files, 200 MB total | none |
| PDF Splitter (browser) | PDF | 100 MB | none | none |
| PDF to Image (browser) | PDF | 100 MB | 300 dpi maximum, page pixel cap | none |
| Image to PDF (browser) | JPG, PNG, WebP | 25 MB each | 50 images | none |

On phones, warn when the total goes past roughly 100 MB, since mobile browsers have much less memory.

**File validation (server tools, in this order):**

1. Check the declared extension against the tool's allow-list; never trust the filename for anything else, and store files under a generated random name.
2. Stream the upload to temporary storage in chunks and stop at the limit, instead of reading the whole body into memory.
3. Check magic bytes: a PDF starts with `%PDF-` near the beginning; a DOCX is a ZIP with `[Content_Types].xml` and a `word/` folder. A mismatch is rejected.
4. Open the file with a tolerant parser (pikepdf or pypdf) to confirm it is structurally valid, get the page count, and detect encryption. Encrypted PDFs get a clear message (unlock first), not a crash.
5. For DOCX, inspect the ZIP before extraction: reject excessive entry counts or a very high expansion ratio (zip bomb). Reject images with absurd pixel dimensions (decompression bomb).

**Containing malicious files.** The conversion engines parse complex untrusted formats, so assume one will eventually be exploited and limit the damage:

- Run the backend as a non-root user in a container with a read-only root filesystem, CPU and memory limits, and **no outbound network access**. That also stops a DOCX from fetching remote images or templates, and stops any exploit from calling out.
- Launch Ghostscript and LibreOffice as subprocesses with a hard timeout that kills the whole process group. Give each LibreOffice run its own throwaway profile directory (so jobs cannot share state or leak into each other) and keep macros disabled.
- Keep Ghostscript's safe mode on (it is the default in current releases) and keep both tools updated, since PDF and Office parsers are a regular source of security fixes.
- Never execute or render PDF JavaScript, and never serve user files with an inline content type.

**Concurrency and memory.**

- Put a semaphore on each heavy tool (for example 2 simultaneous LibreOffice conversions per container; each can use a few hundred MB). Extra users wait in a short queue with a visible "You are number 3 in line" message; beyond a queue limit, return a polite "busy, try again" response.
- Rate-limit per IP (at the reverse proxy or with a small in-memory limiter). No database is needed for this.
- In the browser, run PDF work in Web Workers so the page stays responsive, render and release one page at a time, and revoke object URLs when finished.
- Scale by running more identical containers behind a load balancer. Section 6 and the challenges table explain how to keep that working without shared storage.

**Secure downloads.** Unguessable random tokens (at least 128 bits), tied to one job and valid for one download or a few minutes, whichever comes first. Responses carry `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff` and `Cache-Control: no-store`. There is no listing endpoint and no static folder. Serve everything over HTTPS with HSTS, restrict CORS to your own origin, and set a Content Security Policy.

**Privacy policy must say, in plain words:** which tools run entirely in your browser; that server-processed files are held only in temporary memory-backed storage, are deleted right after download or at most 15 minutes after upload, are never put in a database, never read by staff, never used for analytics or training; that logs hold no file names or contents; and what third parties (hosting, CDN) can technically see in transit.

## 9. Development roadmap

Your seven phases hold up well; I have kept them and added an approval gate at the end of each, so nothing is built on a foundation you have not seen.

&#91;embedded content: development roadmap · 7 phases, 6 approval gates\]

| Phase | Main deliverables | Rough effort (one full-time developer) |
| --- | --- | --- |
| 1. Design system and homepage | Tailwind tokens for colour, type, spacing and radius; Button, Card, Alert, Accordion and input components; Navbar, Footer and the nine homepage sections | 1 to 2 weeks |
| 2. Navigation and tool interfaces | Tool registry, router, generic tool page, all eight tool pages in all ten states with placeholder results, All Tools page, About, Contact and legal stubs | 1 to 2 weeks |
| 3. Frontend interactions and uploads | Dropzone, validation helpers, page-thumbnail worker, reorderable lists, tool runner state machine, API client with upload progress and abort | 1 to 2 weeks |
| 4. Backend architecture | FastAPI app, RAM-backed temp store, sweeper, job endpoints, validation, limits and concurrency guards, Docker image with Ghostscript, LibreOffice, qpdf and fonts | 1 to 2 weeks |
| 5. Implement and test the tools | Order: Merge, Split, Image to PDF and PDF to Image first (no backend needed, they prove the shared shell), then Protect, Compress, Word to PDF, PDF to Word. Tests on encrypted, corrupt, huge, rotated and scanned files | 2 to 3 weeks |
| 6. Security, performance, responsive testing | Malformed and hostile file tests, zip and image bombs, load and memory tests, accessibility audit, real-device checks | 1 to 2 weeks |
| 7. Deployment and optimisation | Hosting, HTTPS and security headers, rate limits, pre-rendered pages, monitoring that never records file content, privacy policy and terms | about 1 week |

The total is roughly 8 to 14 weeks. These are estimates, not commitments; design revision rounds are the biggest swing factor.

## 10. Technical challenges and solutions

| Challenge | Why it is hard | Solution |
| --- | --- | --- |
| Several server instances, no shared database | A file uploaded to instance A cannot be downloaded from instance B, and job status has nowhere to live | Keep each job entirely on one instance: job state in that process's memory, and have the load balancer route by the job token (a hash of the token picks the instance). Simplest start: one instance. A stateless alternative for small files is to return the result in the same HTTP response as the upload, with no job at all |
| "Delete after download" | The server cannot know whether the user actually received the whole file; a dropped connection looks like a finished one | Delete when the response stream completes successfully. If it breaks, keep the file only until its expiry (10 minutes) so a retry works, then the sweeper removes it |
| Abandoned sessions | Users close the tab mid-job | Every job has an expiry stamp; a background task sweeps every 60 seconds; the browser also sends a best-effort delete on `pagehide`, but nothing relies on that |
| Crash or restart leaves files behind | Files outlive the process that tracked them | Wipe the entire temp root on startup, and keep it on RAM-backed storage (tmpfs) so a reboot clears it anyway |
| Reverse proxy writes bodies to disk | Nginx buffers large request bodies in its own temp folder, outside your tmpfs, quietly defeating the RAM-only design | Point the proxy's body temp path at tmpfs or turn request buffering off for upload routes; also disable swap or use encrypted swap on the host |
| Honest progress | Ghostscript and LibreOffice give no percentage | Upload progress is real (from the browser). For Ghostscript, read its per-page output lines to drive a true percentage. For LibreOffice and PDF to Word, show named stages and an elapsed timer instead of an invented percentage |
| PDF to Word fidelity | PDF has no real paragraphs or tables, only positioned glyphs | Use pdf2docx, tell users the layout may differ, and show a before-conversion notice. Do not promise exact formatting |
| Scanned PDFs | No text layer, so conversion yields images or nothing | Detect "no extractable text" and tell the user. OCR (for example Tesseract through OCRmyPDF) is a possible later addition, not part of the eight tools |
| Word to PDF layout shifts | Missing fonts are substituted | Install metric-compatible font families on the server and mention in the FAQ that unusual fonts may be replaced |
| Browser memory limits | Large PDFs at high resolution can crash a phone tab | Work in Web Workers, process one page at a time, cap dpi and pixel size, warn above the size thresholds, and catch out-of-memory errors with a friendly message |
| Password for the Protector crosses the network | It is sensitive even though the file is temporary | HTTPS only, send in the request body (never a URL), keep it in memory for the single call, exclude request bodies from logs and error reports, and zero out references afterwards. Consider the in-browser qpdf build later to remove the server from the picture |
| Abuse of a free service | Conversion is CPU-heavy and attractive to scrapers | Per-IP rate limits, per-tool concurrency caps, size and page caps, queue limits, and optionally a cookie-free bot check on the heaviest tools |
| Search visibility | A client-rendered React app starts with an empty HTML shell | Pre-render the homepage and eight tool pages at build time, with unique titles, descriptions and structured data |
| Library licensing | AGPL components change your obligations | Decide the licence path first (see the decisions list) |

## 11. Decisions needed before implementation

I have picked a default for each so you can approve the list as it stands or change only what you disagree with.

| Decision | Recommended default | Why |
| --- | --- | --- |
| Licence path | Avoid linking PyMuPDF; use Ghostscript as a separate process, pikepdf, pypdf and pdfium-based rendering. Treat pdf2docx as the one exception and confirm its licence consequence | Keeps your own code's licence your choice |
| Where to host the backend | A container host or VPS with a RAM-backed temp folder and a few GB of memory (not a serverless function) | LibreOffice and Ghostscript need installed binaries, fonts and process control |
| Protector at launch | Server side, in memory | Simplest correct option; move to in-browser later if desired |
| Legacy .doc input | DOCX only at launch | Old binary Word files are a larger attack surface |
| OCR for scanned PDFs | Not in version 1; clear message instead | Keeps scope to the eight tools you listed |
| TypeScript | Optional; JavaScript is fine to start | Easy to adopt later |
| Analytics | None, or cookie-free page-view counts only, never touching file data | Matches the privacy promise |
| Brand name and logo | Needed before Phase 1 visuals | The design system needs a wordmark to be finalised |

Once you confirm these (or tell me what to change), the next step is Phase 1: the design system and homepage.
