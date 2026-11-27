export function HowToImageToPdf() {
  const steps = [
    {
      num: 1,
      title: "Upload Images",
      desc: "Select JPG, PNG, or other supported images.",
      icon: (
        <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.8" width="36" height="36" aria-hidden="true">
          <rect x="6" y="8" width="32" height="28" rx="4" fill="#FFFFFF" stroke="#C91F2B" />
          <circle cx="16" cy="18" r="4" fill="#FFF1F1" stroke="#A91422" />
          <path d="M8 30l9-8 7 6 5-4 7 6" stroke="#C91F2B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      num: 2,
      title: "Arrange Images",
      desc: "Reorder your images into the desired sequence.",
      icon: (
        <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.8" width="36" height="36" aria-hidden="true">
          <rect x="6" y="10" width="14" height="24" rx="2" fill="#FFFFFF" stroke="#C91F2B" />
          <rect x="24" y="10" width="14" height="24" rx="2" fill="#FFF1F1" stroke="#A91422" />
          <path d="M16 22h12M24 18l4 4-4 4" stroke="#C91F2B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      num: 3,
      title: "Customize PDF",
      desc: "Choose page size, orientation, image fit, and margins.",
      icon: (
        <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.8" width="36" height="36" aria-hidden="true">
          <rect x="8" y="6" width="28" height="32" rx="3" fill="#FFFFFF" stroke="#C91F2B" />
          <path d="M14 14h16M14 20h16M14 26h10" stroke="#C91F2B" strokeWidth="2" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      num: 4,
      title: "Download PDF",
      desc: "Generate and download your combined PDF document.",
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
    <section id="how-to-convert-images" className="imgtopdf-how-section" aria-labelledby="how-to-convert-images-heading">
      <div className="page-shell">
        <div className="imgtopdf-how-card">
          <h2 id="how-to-convert-images-heading" className="imgtopdf-how__title">
            How to Convert Images to PDF
          </h2>
          <p className="imgtopdf-how__subtitle">
            Turn your images into a single PDF in four simple steps.
          </p>

          <div className="imgtopdf-how__grid">
            {steps.map((step, idx) => (
              <div key={step.num} className="imgtopdf-how__step">
                <div className="imgtopdf-how__disc">
                  <span className="imgtopdf-how__badge">{step.num}</span>
                  <div className="imgtopdf-how__icon">{step.icon}</div>
                </div>
                <h3 className="imgtopdf-how__step-title">{step.title}</h3>
                <p className="imgtopdf-how__step-desc">{step.desc}</p>
                {idx < steps.length - 1 && (
                  <div className="imgtopdf-how__connector" aria-hidden="true">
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
