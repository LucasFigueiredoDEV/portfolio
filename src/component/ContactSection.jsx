import { siDiscord, siGithub } from 'simple-icons'

const profiles = [
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/lucas-figueiredo-developer/' },
  { name: 'GitHub', href: 'https://github.com/lucasFigueiredoDEV', icon: siGithub },
  { name: 'Discord', href: 'https://discord.com/users/333462800989028352', icon: siDiscord },
]

export default function ContactSection({ heading, contact }) {
  return (
    <div>
      <h2 className="display-6 fw-bold mb-3">{heading}</h2>
      <p className="lead text-body-secondary mb-3">{contact.intro}</p>
      <a className="contact-email fw-semibold text-decoration-none" href={`mailto:${contact.email}`}>
        {contact.email}
      </a>
      <div className="d-flex gap-3 mt-4">
        {profiles.map(({ name, href, icon }) => (
          <a className="contact-social rounded-3" href={href} key={name}
            target="_blank" rel="noopener noreferrer" aria-label={name} title={name}>
            {icon ? (
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                <path d={icon.path} />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="2" />
                <path d="M7 10v8M7 7h.01M11 18v-8M11 13a3 3 0 0 1 6 0v5" />
              </svg>
            )}
          </a>
        ))}
      </div>
    </div>
  )
}
