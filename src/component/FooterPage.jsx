import AboutSection from './AboutSection.jsx'
import ContactSection from './ContactSection.jsx'

export default function FooterPage({ content, page }) {
  const { footer, home, about, contact, sections } = content
  const heading = sections.find(section => section.id === page)?.heading

  return (
    <main className="container footer-page py-4 py-lg-5">
      <a className="portfolio-back d-inline-flex align-items-center gap-2 text-decoration-none fw-medium mb-3" href="/">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 12H4m7-7-7 7 7 7" />
        </svg>
        {footer.back}
      </a>
      <article className="home-panel">
        <h1 className="fw-bold mb-4">{footer[page]}</h1>
        {page === 'sobre' && (
          <>
            <p className="lead text-body-secondary pb-4 mb-4 border-bottom">{home.description}</p>
            <AboutSection heading={heading} about={about} />
          </>
        )}
        {page === 'contato' && <ContactSection heading={heading} contact={contact} />}
        {page === 'termos' && (
          <>
            {footer.terms.map(([title, description]) => (
              <section key={title} className="border-top py-3">
                <h2 className="h5 fw-semibold">{title}</h2>
                <p className="text-body-secondary mb-0">{description}</p>
              </section>
            ))}
            <a className="contact-email fw-semibold text-decoration-none" href={`mailto:${contact.email}`}>{contact.email}</a>
          </>
        )}
      </article>
    </main>
  )
}
