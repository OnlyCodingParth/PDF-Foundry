export function HowToConvert() {
  const steps = [
    {
      num: 1,
      title: "Upload PDF",
      desc: "Select the PDF document you want to convert.",
      icon: (
        <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="2" width="36" height="36" aria-hidden="true">
          <path d="M6 12a3 3 0 0 1 3-3h8l4 4h14a3 3 0 0 1 3 3v16a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V12z" fill="#FFF1F1" stroke="#C91F2B" />
          <path d="M22 28V18" stroke="#C91F2B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M17 23l5 5 5-5" stroke="#C91F2B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      num: 2,
      title: "Choose Image Settings",
      desc: "Select JPG or PNG, page range, quality, and resolution.",
      icon: (
        <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.8" width="36" height="36" aria-hidden="true">
          <rect x="6" y="8" width="32" height="28" rx="4" fill="#FFFFFF" stroke="#C91F2B" />
          <circle cx="16" cy="18" r="4" fill="#FFF1F1" stroke="#A91422" />
          <path d="M8 30l9-8 7 6 5-4 7 6" stroke="#C91F2B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      num: 3,
      title: "Convert PDF",
      desc: "Convert the selected PDF pages into high-quality images.",
      icon: (
        <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.8" width="36" height="36" aria-hidden="true">
          <circle cx="22" cy="22" r="16" fill="#FFF1F1" stroke="#C91F2B" strokeWidth="2" />
          <path d="M18 16l8 6-8 6V16z" fill="#C91F2B" stroke="none" />
        </svg>
      ),
    },
    {
      num: 4,
      title: "Download Images",
      desc: "Download individual images or all images together in a ZIP file.",
      icon: (
        <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.8" width="36" height="36" aria-hidden="true">
          <circle cx="22" cy="22" r="18" fill="#FFF1F1" stroke="none" />
          <rect x="13" y="10" width="18" height="24" rx="3" fill="#FFFFFF" stroke="#C91F2B" />
          <path d="M22 17v10" stroke="#C91F2B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M17 23l5 5 5-5" stroke="#C91F2B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
  ]

  return (
    <section id="how-to-convert" className="pdftoimage-how-section" aria-labelledby="how-to-convert-heading">
      <div className="page-shell">
        <div className="pdftoimage-how-card">
          <h2 id="how-to-convert-heading" className="pdftoimage-how__title">
            How to Convert PDF to Image
          </h2>

          <div className="pdftoimage-how__grid">
            {steps.map((step, idx) => (
              <div key={step.num} className="pdftoimage-how__step">
                <div className="pdftoimage-how__disc">
                  <span className="pdftoimage-how__badge">{step.num}</span>
                  <div className="pdftoimage-how__icon">{step.icon}</div>
                </div>
                <h3 className="pdftoimage-how__step-title">{step.title}</h3>
                <p className="pdftoimage-how__step-desc">{step.desc}</p>
                {idx < steps.length - 1 && (
                  <div className="pdftoimage-how__connector" aria-hidden="true">
                    ➔
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
