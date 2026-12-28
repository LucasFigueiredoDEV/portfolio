export default function Footer({ text, page }) {
  return (
    <footer className="site-footer border-top bg-body mt-auto">
      <div className="container portfolio-container footer-inner py-3">
        <a className="fw-semibold text-body text-decoration-none" href={page ? '/' : '#inicio'}>lulucasdev</a>
        <nav className="footer-nav d-flex flex-wrap justify-content-center gap-3 gap-sm-4 small" aria-label={text.label}>
          {['sobre', 'contato', 'termos'].map((path, index) => (
            <a key={path} href={`/${path}/`} className="section-link text-decoration-none"
              aria-current={page === path ? 'page' : undefined}>
              {text.links[index]}
            </a>
          ))}
        </nav>
        <span className="small text-body-secondary">© {new Date().getFullYear()} {text.credit}</span>
      </div>
    </footer>
  )
}
