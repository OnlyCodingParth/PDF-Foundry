export function HowToMerge() {
  const steps = [
    {
      num: "01",
      title: "Step 01 — Upload PDFs",
      desc: "Select or drag multiple PDF files into the upload area.",
      icon: (
        <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="2" width="36" height="36" aria-hidden="true">
          <path d="M6 12a3 3 0 0 1 3-3h8l4 4h14a3 3 0 0 1 3 3v16a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V12z" fill="#FFF1F1" stroke="#C91F2B" />
          <path d="M22 28V18" stroke="#C91F2B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M17 23l5 5 5-5" stroke="#C91F2B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      num: "02",
      title: "Step 02 — Arrange Files",
      desc: "Drag and reorder files to choose their final sequence.",
      icon: (
        <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.8" width="36" height="36" aria-hidden="true">
          <rect x="6" y="8" width="16" height="22" rx="3" fill="#FFFFFF" stroke="#C91F2B" />
          <rect x="22" y="14" width="16" height="22" rx="3" fill="#FFF1F1" stroke="#A91422" />
          <path d="M18 14 C 24 10, 26 10, 28 12" stroke="#C91F2B" strokeWidth="2" strokeLinecap="round" />
          <path d="M26 9l3 3-3 3" stroke="#C91F2B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      num: "03",
      title: "Step 03 — Merge PDFs",
      desc: "Click Merge PDFs to combine your selected documents.",
      icon: (
        <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" strokeWidth="1.8" width="36" height="36" aria-hidden="true">
          <rect x="8" y="6" width="18" height="24" rx="3" fill="#F4EAEA" stroke="#EAE6E6" />
          <rect x="13" y="10" width="18" height="24" rx="3" fill="#FFFFFF" stroke="#C91F2B" />
          <rect x="17" y="15" width="10" height="6" rx="2" fill="#C91F2B" />
          <text x="22" y="20" fill="#FFFFFF" fontSize="4.5" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">PDF</text>
        </svg>
      ),
    },
    {
      num: "04",
      title: "Step 04 — Download",
      desc: "Download your newly combined PDF document.",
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
    <section className="merger-how-section" aria-labelledby="how-to-merge-heading">
      <div className="page-shell">
        <h2 id="how-to-merge-heading" className="merger-how__title">
          How to Merge PDF Files
        </h2>

        <div className="merger-how__grid">
          {steps.map((step) => (
            <div key={step.num} className="merger-how__card">
              <div className="merger-how__card-content">
                <span className="merger-how__card-num">{step.num}</span>
                <h3 className="merger-how__card-title">{step.title}</h3>
                <p className="merger-how__card-desc">{step.desc}</p>
              </div>
              <div className="merger-how__card-icon">{step.icon}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
