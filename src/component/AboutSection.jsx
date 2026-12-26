const icons = {
  development: <><path d="m8 8-4 4 4 4" /><path d="m16 8 4 4-4 4" /><path d="m14 5-4 14" /></>,
  automation: <><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="13" width="8" height="8" rx="2" /><path d="M7 11v4a2 2 0 0 0 2 2h4" /></>,
  infrastructure: <><rect x="3" y="3" width="18" height="8" rx="2" /><rect x="3" y="13" width="18" height="8" rx="2" /><path d="M7 7h.01M7 17h.01" /></>,
  quality: <><path d="m12 2 8 4v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6l8-4Z" /><path d="m9 12 2 2 4-4" /></>,
  architecture: <><path d="m3 9 9-6 9 6M3 9h18M5 13h14M4 17h16M3 21h18" /></>,
  leadership: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-2a6 6 0 0 1 12 0v2M17 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 5v1" /></>,
}

function AreaIcon({ name }) {
  return (
    <svg className="about-area-icon" width="24" height="24" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true">
      {icons[name]}
    </svg>
  )
}

export default function AboutSection({ heading, about }) {
  return (
    <>
      <h2 className="section-heading fw-bold mb-3">{heading}</h2>
      <p className="text-body-secondary mb-4">{about.intro}</p>
      <div className="row g-3">
        {about.areas.map(({ id, title, description }) => (
          <div className="col-12 col-sm-6" key={id}>
            <article className="about-area-card h-100 p-3 rounded-4">
              <AreaIcon name={id} />
              <h3 className="h6 fw-semibold mt-3 mb-2">{title}</h3>
              <p className="portfolio-card-description text-body-secondary mb-0">{description}</p>
            </article>
          </div>
        ))}
      </div>
      <p className="text-body-secondary mt-4 mb-0">{about.outro}</p>
    </>
  )
}
