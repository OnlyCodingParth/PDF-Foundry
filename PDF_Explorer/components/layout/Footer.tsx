import "../../FOOTER-OF-PDF-FOUNDERY/pdf-foundry-footer.css"
import "../../FOOTER-OF-PDF-FOUNDERY/pdf-foundry-footer.js"

export function Footer({ basePath = "/" }: { basePath?: string; tools?: { name: string; href: string }[] }) {
  return (
    <footer id="contact" className="footer-wrap">
      <pdf-foundry-footer data-base={basePath}></pdf-foundry-footer>
    </footer>
  )
}
