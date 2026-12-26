import { siGithub } from 'simple-icons'

function ProjectLink({ href, label, icon }) {
  return (
    <a className="project-link text-decoration-none" href={href} target="_blank"
      rel="noopener noreferrer" aria-label={label}>
      {icon === 'code' ? (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
          <path d={siGithub.path} />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none"
          stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
          strokeLinejoin="round" aria-hidden="true">
          <path d="M14 4h6v6M20 4l-9 9" />
          <path d="M20 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h5" />
        </svg>
      )}
      {label}
    </a>
  )
}

export default function ProjectsSection({ heading, projects, projectHandlers }) {
  return (
    <>
      <h2 className="section-heading fw-bold mb-4">{heading}</h2>
      <div className="row g-3">
        {projects.items.map(project => (
          <div className="col-12 col-md-6" key={project.id}>
            <article className="project-card rounded-4 p-3 h-100" {...projectHandlers}>
              <div className="d-flex align-items-start justify-content-between gap-2">
                <h3 className="h5 fw-semibold mb-3">{project.title}</h3>
                {project.featured && <span className="project-star" role="img" aria-label={projects.featuredLabel}>★</span>}
              </div>
              <p className="portfolio-card-description text-body-secondary mb-3">{project.description}</p>
              <ul className="project-tags list-unstyled d-flex flex-wrap gap-2 mt-auto mb-0">
                {project.technologies.map(technology => <li className="project-tag" key={technology}>{technology}</li>)}
              </ul>
              {(project.codeUrl || project.demoUrl) && (
                <div className="d-flex flex-wrap gap-2 mt-3">
                  {project.codeUrl && <ProjectLink href={project.codeUrl} label={projects.codeLabel} icon="code" />}
                  {project.demoUrl && <ProjectLink href={project.demoUrl} label={projects.demoLabel} icon="demo" />}
                </div>
              )}
            </article>
          </div>
        ))}
      </div>
    </>
  )
}
