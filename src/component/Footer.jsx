export default function Footer({ text }) {
  return (
    <footer className="site-footer border-top bg-body">
      <div className="container portfolio-container py-4 d-flex flex-wrap align-items-center justify-content-between gap-2">
        <a className="fw-semibold text-body text-decoration-none" href="#inicio">lulucasdev</a>
        <span className="small text-body-secondary">© {new Date().getFullYear()} {text.credit}</span>
      </div>
    </footer>
  )
}
