import {
  siElectron, siGit, siGithub, siIonic, siJavascript, siLaravel,
  siLinux, siMysql, siPhp, siPython, siReact, siRedis, siTypescript, siVuedotjs,
} from 'simple-icons'

const icons = {
  php: siPhp,
  javascript: siJavascript,
  typescript: siTypescript,
  python: siPython,
  laravel: siLaravel,
  vue: siVuedotjs,
  react: siReact,
  ionic: siIonic,
  electron: siElectron,
  linux: siLinux,
  git: siGit,
  github: siGithub,
  mysql: siMysql,
  redis: siRedis,
}

export const groups = [
  { id: 'languages', technologies: [
    ['php', 'PHP'], ['javascript', 'JavaScript'], ['typescript', 'TypeScript'],
    ['python', 'Python'], ['sql', 'SQL'],
  ] },
  { id: 'frameworks', technologies: [
    ['laravel', 'Laravel'], ['vue', 'Vue.js'], ['react', 'React'],
    ['ionic', 'Ionic'], ['electron', 'Electron'],
  ] },
  { id: 'tools', technologies: [
    ['linux', 'Linux'], ['git', 'Git'], ['github', 'GitHub'],
    ['mysql', 'MySQL'], ['redis', 'Redis'],
  ] },
]

function Technology({ id, name }) {
  const icon = icons[id]
  const color = icon ? `#${icon.hex}` : '#4479A1'
  const darkIcon = id === 'github'
  const lightIcon = id === 'javascript' || id === 'linux'

  return (
    <li className="tech-item" tabIndex={0}
      style={{ '--tech-color': color, '--tech-hover-bg': darkIcon ? '#f5f5f5' : lightIcon ? '#252525' : 'var(--bs-tertiary-bg)' }}>
      <span className="tech-icon" aria-hidden="true">
        {icon ? (
          <svg viewBox="0 0 24 24" fill="currentColor"><path d={icon.path} /></svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="12" cy="5" rx="9" ry="3" />
            <path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5M3 12c0 1.7 4 3 9 3s9-1.3 9-3" />
          </svg>
        )}
      </span>
      <span className="tech-name">{name}</span>
    </li>
  )
}

export default function TechStack({ heading, tech }) {
  return (
    <>
      <h2 className="section-heading fw-bold mb-3">{heading}</h2>
      <p className="text-body-secondary mb-4">{tech.intro}</p>
      <div className="tech-panel rounded-4 p-3 p-sm-4">
        {groups.map(group => (
          <div className="tech-group" key={group.id}>
            <h3 className="small text-body-secondary fw-normal mb-3">{tech.groups[group.id]}</h3>
            <ul className="tech-list list-unstyled mb-0">
              {group.technologies.map(([id, name]) => <Technology key={id} id={id} name={name} />)}
            </ul>
          </div>
        ))}
      </div>
    </>
  )
}
