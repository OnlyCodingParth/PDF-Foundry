export function HowToSplit() {
  const steps = [
    {
      num: 1,
      title: "Upload PDF",
      desc: "Select or drag and drop the PDF file you want to split.",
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
      title: "Choose Split Method",
      desc: "Extract selected pages or divide your PDF into multiple files.",
      icon: (
        <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.8" width="36" height="36" aria-hidden="true">
          <rect x="8" y="8" width="28" height="28" rx="4" fill="#FFF1F1" stroke="#A91422" />
          <path d="M15 22l4 4 10-10" stroke="#C91F2B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      num: 3,
      title: "Select Pages",
      desc: "Choose individual pages, enter page ranges, or configure the split settings.",
      icon: (
        <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.8" width="36" height="36" aria-hidden="true">
          <rect x="7" y="6" width="30" height="32" rx="3" fill="#FFFFFF" stroke="#C91F2B" />
          <path d="M14 14h16M14 20h16M14 26h10" stroke="#C91F2B" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      num: 4,
      title: "Download PDF Files",
      desc: "Download your extracted PDF or all the generated PDF files.",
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
    <section className="splitter-how-section" aria-labelledby="how-to-split-heading">
      <div className="page-shell">
        <h2 id="how-to-split-heading" className="splitter-how__title">
          How to Split a PDF
        </h2>

        <div className="splitter-how__grid">
          {steps.map((step, idx) => (
            <div key={step.num} className="splitter-how__card">
              <div className="splitter-how__card-disc">
                <span className="splitter-how__card-badge">{step.num}</span>
                <div className="splitter-how__card-icon">{step.icon}</div>
              </div>
              <h3 className="splitter-how__card-title">{step.title}</h3>
              <p className="splitter-how__card-desc">{step.desc}</p>
              {idx < steps.length - 1 && (
                <div className="splitter-how__connector" aria-hidden="true">
                  ➔
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
