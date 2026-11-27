export function HowToCompress() {
  const steps = [
    { num: "1.", text: "Upload your PDF file." },
    { num: "2.", text: "Select your preferred compression level." },
    { num: "3.", text: "Click Compress PDF." },
    { num: "4.", text: "Download your optimized PDF." },
  ]

  return (
    <section className="compressor-how-section" aria-labelledby="how-to-compress-heading">
      <div className="page-shell">
        <h2 id="how-to-compress-heading" className="compressor-how__title">
          How to Compress a PDF
        </h2>

        <div className="compressor-how__grid">
          {steps.map((step) => (
            <div key={step.num} className="compressor-how__col">
              <span className="compressor-how__num">{step.num}</span>
              <p className="compressor-how__text">{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
