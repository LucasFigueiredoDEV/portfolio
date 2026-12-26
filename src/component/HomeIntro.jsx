import { useEffect, useState } from 'react'
import { socialProfiles } from './socialProfiles.js'
import SocialIcon from './SocialIcon.jsx'

const introProfiles = socialProfiles.filter(({ name }) => name === 'GitHub' || name === 'LinkedIn')

function TypedRoles({ roles }) {
  const [state, setState] = useState({ index: 0, length: 0, deleting: false })
  const [reduceMotion, setReduceMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduceMotion(preference.matches)
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (reduceMotion) return undefined
    const word = roles[state.index]
    let delay = state.deleting ? 38 : 75
    if (!state.deleting && state.length === word.length) delay = 1800
    if (state.deleting && state.length === 0) delay = 350

    const timer = window.setTimeout(() => {
      setState(current => {
        if (!current.deleting && current.length === roles[current.index].length) {
          return { ...current, deleting: true }
        }
        if (current.deleting && current.length === 0) {
          return { index: (current.index + 1) % roles.length, length: 0, deleting: false }
        }
        return { ...current, length: current.length + (current.deleting ? -1 : 1) }
      })
    }, delay)
    return () => window.clearTimeout(timer)
  }, [roles, state, reduceMotion])

  return (
    <div className="home-role">
      <span className="visually-hidden">{roles.join(', ')}</span>
      <span aria-hidden="true">
        {reduceMotion ? roles.join(' · ') : roles[state.index].slice(0, state.length)}
        {!reduceMotion && <span className="home-cursor" />}
      </span>
    </div>
  )
}

export default function HomeIntro({ heading, home, language, onContact }) {
  return (
    <>
      <h1 className="home-name fw-bold mb-3">{heading}</h1>
      <TypedRoles key={language} roles={home.roles} />
      <p className="home-slogan lead fw-medium mb-0">{home.slogan}</p>
      <p className="home-description text-body-secondary mt-3 mb-0">{home.description}</p>
      <div className="d-flex flex-wrap align-items-center gap-2 mt-4">
        <a className="btn btn-primary home-projects-link" href="#projetos">{home.projectsLabel}</a>
        <a className="btn btn-outline-secondary d-inline-flex align-items-center gap-2"
          href={import.meta.env.BASE_URL + encodeURIComponent(home.resumeFile)}
          target="_blank" rel="noopener noreferrer"
          aria-label={`${home.resumeLabel} (${home.resumeNewTab})`}>
          {home.resumeLabel}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round"
            strokeLinejoin="round" aria-hidden="true">
            <path d="M14 4h6v6M20 4l-9 9" />
            <path d="M20 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h5" />
          </svg>
        </a>
      </div>
      <nav className="d-flex align-items-center gap-2 mt-3" aria-label={home.socialLabel}>
        {introProfiles.map(({ name, href, icon }) => (
          <a className="home-social-link rounded-3" href={href} key={name} onClick={onContact}
            target="_blank" rel="noopener noreferrer" aria-label={name} title={name}>
            <SocialIcon icon={icon} />
          </a>
        ))}
      </nav>
    </>
  )
}
