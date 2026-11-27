export function HowToPdfToWord() {
  const steps = [
    {
      num: 1,
      title: "Upload PDF",
      desc: "Select the PDF document you want to convert.",
      icon: (
        <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.8" width="36" height="36" aria-hidden="true">
          <rect x="10" y="6" width="24" height="32" rx="3" fill="#FFFFFF" stroke="#C91F2B" />
          <path d="M16 16h12M16 22h12M16 28h8" stroke="#C91F2B" strokeWidth="2" strokeLinecap="round" />
          <path d="M22 28v-8M19 23l3-3 3 3" stroke="#A91422" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      num: 2,
      title: "Choose Conversion Mode",
      desc: "Select Standard Conversion or OCR Conversion for scanned documents.",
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
      title: "Customize Layout",
      desc: "Choose between preserving the original layout and prioritizing editable text.",
      icon: (
        <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.8" width="36" height="36" aria-hidden="true">
          <rect x="8" y="7" width="28" height="30" rx="3" fill="#FFFFFF" stroke="#C91F2B" />
          <path d="M14 14h16M14 20h12M14 26h16M14 31h8" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="31" cy="20" r="2" fill="#C91F2B" />
        </svg>
      ),
    },
    {
      num: 4,
      title: "Download Word Document",
      desc: "Convert your PDF and download the editable DOCX file.",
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
    <section id="how-to-convert-pdf-to-word" className="pdftoword-how-section" aria-labelledby="how-to-convert-pdf-to-word-heading">
      <div className="page-shell">
        <div className="pdftoword-how-card">
          <h2 id="how-to-convert-pdf-to-word-heading" className="pdftoword-how__title">
            How to Convert PDF to Word
          </h2>
          <p className="pdftoword-how__subtitle">
            Turn any PDF into an editable Word document in four simple steps.
          </p>

          <div className="pdftoword-how__grid">
            {steps.map((step, idx) => (
              <div key={step.num} className="pdftoword-how__step">
                <div className="pdftoword-how__disc">
                  <span className="pdftoword-how__badge">{step.num}</span>
                  <div className="pdftoword-how__icon">{step.icon}</div>
                </div>
                <h3 className="pdftoword-how__step-title">{step.title}</h3>
                <p className="pdftoword-how__step-desc">{step.desc}</p>
                {idx < steps.length - 1 && (
                  <div className="pdftoword-how__connector" aria-hidden="true">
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
