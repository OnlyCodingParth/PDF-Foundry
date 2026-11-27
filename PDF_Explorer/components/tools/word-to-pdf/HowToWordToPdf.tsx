export function HowToWordToPdf() {
  const steps = [
    {
      num: 1,
      title: "Upload Word Document",
      desc: "Select the DOCX file you want to convert.",
      icon: (
        <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.8" width="36" height="36" aria-hidden="true">
          <rect x="10" y="6" width="24" height="32" rx="3" fill="#FFFFFF" stroke="#475569" />
          <path d="M15 16h14M15 22h14M15 28h8" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
          <path d="M22 28v-8M19 23l3-3 3 3" stroke="#C91F2B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      num: 2,
      title: "Choose PDF Settings",
      desc: "Pick the page size, orientation, and quality.",
      icon: (
        <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.8" width="36" height="36" aria-hidden="true">
          <circle cx="22" cy="22" r="16" fill="#FFF1F1" stroke="#C91F2B" />
          <path d="M15 22h14M22 15v14" stroke="#A91422" strokeWidth="2" strokeLinecap="round" />
          <circle cx="22" cy="22" r="5" fill="#FFFFFF" stroke="#C91F2B" strokeWidth="1.5" />
        </svg>
      ),
    },
    {
      num: 3,
      title: "Convert to PDF",
      desc: "We lay out every page and build your PDF in your browser.",
      icon: (
        <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.8" width="36" height="36" aria-hidden="true">
          <rect x="8" y="7" width="28" height="30" rx="3" fill="#FFFFFF" stroke="#C91F2B" />
          <path d="M14 14h16M14 20h12M14 26h16M14 31h8" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M28 28l6-6-6-6" stroke="#C91F2B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      num: 4,
      title: "Download PDF",
      desc: "Preview the result and download your PDF.",
      icon: (
        <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.8" width="36" height="36" aria-hidden="true">
          <circle cx="22" cy="22" r="18" fill="#FFF1F1" stroke="none" />
          <rect x="13" y="10" width="18" height="24" rx="3" fill="#FFFFFF" stroke="#C91F2B" />
          <path d="M22 17v10M17 23l5 5 5-5" stroke="#C91F2B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
  ]

  return (
    <section id="how-to-convert-word-to-pdf" className="wordtopdf-how-section" aria-labelledby="how-to-convert-word-to-pdf-heading">
      <div className="page-shell">
        <div className="wordtopdf-how-card">
          <h2 id="how-to-convert-word-to-pdf-heading" className="wordtopdf-how__title">
            How to Convert Word to PDF
          </h2>
          <p className="wordtopdf-how__subtitle">
            Turn your Word document into a polished PDF in four simple steps.
          </p>

          <div className="wordtopdf-how__grid">
            {steps.map((step, idx) => (
              <div key={step.num} className="wordtopdf-how__step">
                <div className="wordtopdf-how__disc">
                  <span className="wordtopdf-how__badge">{step.num}</span>
                  <div className="wordtopdf-how__icon">{step.icon}</div>
                </div>
                <h3 className="wordtopdf-how__step-title">{step.title}</h3>
                <p className="wordtopdf-how__step-desc">{step.desc}</p>
                {idx < steps.length - 1 && (
                  <div className="wordtopdf-how__connector" aria-hidden="true">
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
