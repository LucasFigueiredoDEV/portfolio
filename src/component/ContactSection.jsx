import { socialProfiles } from './socialProfiles.js'
import SocialIcon from './SocialIcon.jsx'

export default function ContactSection({ heading, contact, onContact }) {
  return (
    <div>
      <h2 className="section-heading fw-bold mb-3">{heading}</h2>
      <p className="lead text-body-secondary mb-3">{contact.intro}</p>
      <a className="contact-email fw-semibold text-decoration-none" href={`mailto:${contact.email}`} onClick={onContact}>
        {contact.email}
      </a>
      <div className="d-flex gap-3 mt-4">
        {socialProfiles.map(({ name, href, icon }) => (
          <a className="contact-social rounded-3" href={href} key={name} onClick={onContact}
            target="_blank" rel="noopener noreferrer" aria-label={name} title={name}>
            <SocialIcon icon={icon} />
          </a>
        ))}
      </div>
    </div>
  )
}
