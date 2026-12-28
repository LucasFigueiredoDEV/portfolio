import { useHydrated } from './useHydrated.js'
import { lazy, useEffect, useLayoutEffect, useRef, useState } from 'react'
import AvatarStage from './component/avatar/AvatarStage.jsx'
import DeveloperStats from './component/DeveloperStats.jsx'
import LanguageSelector from './component/LanguageSelector.jsx'
import ThemeToggle from './component/ThemeToggle.jsx'
import HomeIntro from './component/HomeIntro.jsx'
import AboutSection from './component/AboutSection.jsx'
import TechStack from './component/TechStack.jsx'
import ContactSection from './component/ContactSection.jsx'
import FooterPage from './component/FooterPage.jsx'
import Footer from './component/Footer.jsx'
import JourneySection from './component/JourneySection.jsx'
import ProjectsSection from './component/ProjectsSection.jsx'
import { useAvatarControls } from './component/avatar/useAvatarControls.js'
import { translations } from './locales/translations.js'
import { useLanguage } from './locales/useLanguage.js'
import { useTheme } from './theme/useTheme.js'

const Avatar = lazy(() => import('./component/avatar/Avatar.jsx'))

function Header({ content, language, setLanguage, theme, toggleTheme, page, activeSection, onContact }) {
  const headerRef = useRef(null)
  const menuButtonRef = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const header = headerRef.current
    if (!header) return undefined
    const updateHeight = () => {
      document.documentElement.style.setProperty('--portfolio-header-height', `${header.offsetHeight}px`)
    }
    updateHeight()
    const observer = new ResizeObserver(updateHeight)
    observer.observe(header)
    return () => {
      observer.disconnect()
      document.documentElement.style.removeProperty('--portfolio-header-height')
    }
  }, [])

  useEffect(() => {
    if (!menuOpen) return undefined
    const closeOutside = event => {
      if (!headerRef.current?.contains(event.target)) setMenuOpen(false)
    }
    const closeOnEscape = event => {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      menuButtonRef.current?.focus()
    }
    const desktop = window.matchMedia('(min-width: 992px)')
    const closeOnDesktop = () => {
      if (desktop.matches) setMenuOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    desktop.addEventListener('change', closeOnDesktop)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
      desktop.removeEventListener('change', closeOnDesktop)
    }
  }, [menuOpen])

  return (
    <header className="sticky-top border-bottom bg-body" ref={headerRef}>
      <div className="container portfolio-container portfolio-header-inner py-3">
        <a className="portfolio-brand fw-semibold text-body text-decoration-none" href={page ? "/" : "#inicio"}>{content.siteTitle}</a>
        <div className="portfolio-header-controls d-flex align-items-center gap-2">
          <ThemeToggle theme={theme} onToggle={toggleTheme} text={content.theme} />
          <LanguageSelector
            language={language}
            label={content.languageSelectorLabel}
            onChange={setLanguage}
          />
        </div>
        <button
          type="button"
          className="btn header-control portfolio-menu-toggle"
          aria-controls="portfolio-navigation"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? content.menu.close : content.menu.open}
          onClick={() => setMenuOpen(open => !open)}
          ref={menuButtonRef}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {menuOpen ? (
              <path d="M5 5l14 14M19 5 5 19" />
            ) : (
              <path d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
        <nav className={`portfolio-nav${menuOpen ? ' is-open' : ''}`} id="portfolio-navigation" aria-label={content.navigationLabel}>
          {content.sections.map(({ id, title }) => (
            <a className={`section-link text-decoration-none${activeSection === id ? ' is-active' : ''}`}
              onClick={() => {
                setMenuOpen(false)
                if (id === 'contato') onContact?.()
              }}
              href={(page ? '/#' : '#') + id} key={id} aria-current={activeSection === id ? 'location' : undefined}>
              {title}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}

function Home({ headerProps }) {
  const { content, language, theme } = headerProps
  const hydrated = useHydrated()
  const {
    activeSection, controlsRef, contentRef, onContact, onStatInteraction, projectHandlers, sleeping,
  } = useAvatarControls()

  useLayoutEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined
    const elements = document.querySelectorAll('[data-scroll-reveal]')
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' })

    elements.forEach(element => {
      element.classList.add('reveal-ready')
      observer.observe(element)
    })
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <Header {...headerProps} activeSection={activeSection} onContact={onContact} />
      <main className="container portfolio-container py-4 py-lg-5">
        <div className="portfolio-layout">
          <div className="portfolio-content" ref={contentRef}>
            {content.sections.map(({ id, title, heading, description }) => (
              <section
                className="portfolio-section d-flex flex-column justify-content-center border-bottom"
                data-avatar-section={id}
                id={id}
                key={id}
              >
                <div className={`section-reveal${id === 'inicio' ? ' home-panel' : ''}`} data-scroll-reveal>
                  <p className="text-uppercase text-body-secondary small fw-semibold mb-2">
                    {id === 'inicio' ? content.home.welcome : title}
                  </p>
                  {id === 'inicio' ? (
                    <HomeIntro heading={heading} home={content.home} language={language} onContact={onContact} />
                  ) : id === 'sobre' ? (
                    <AboutSection heading={heading} about={content.about} />
                  ) : id === 'jornada' ? (
                    <JourneySection heading={heading} journey={content.journey} />
                  ) : id === 'tecnologias' ? (
                    <TechStack heading={heading} tech={content.tech} />
                  ) : id === 'projetos' ? (
                    <ProjectsSection heading={heading} projects={content.projects} projectHandlers={projectHandlers} />
                  ) : id === 'contato' ? (
                    <ContactSection heading={heading} contact={content.contact} onContact={onContact} />
                  ) : (
                    <>
                      <h2 className="section-heading fw-bold mb-3">{heading}</h2>
                      <p className="lead text-body-secondary mb-0">{description}</p>
                    </>
                  )}
                </div>
              </section>
            ))}
          </div>
          <div className="portfolio-avatar">
            {hydrated && <div className="avatar-column">
              <AvatarStage
                AvatarComponent={Avatar}
                sleeping={sleeping}
                theme={theme}
                activeSection={activeSection}
                controlsRef={controlsRef}
                text={content.avatar}
              />
              <DeveloperStats text={content.developerStats} sleeping={sleeping} onInteract={onStatInteraction} />
            </div>}
          </div>
        </div>
      </main>
    </>
  )
}

export default function App({ page }) {
  const hydrated = useHydrated()
  const [preferredLanguage, setLanguage] = useLanguage(page)
  const [preferredTheme, toggleTheme] = useTheme()
  const language = hydrated ? preferredLanguage : 'pt-BR'
  const theme = hydrated ? preferredTheme : 'light'
  const content = translations[language]

  const headerProps = { content, language, setLanguage, theme, toggleTheme, page }

  return (
    <div className="app-shell">
      {page ? (
        <>
          <Header {...headerProps} />
          <FooterPage content={content} page={page} />
        </>
      ) : (
        <Home headerProps={headerProps} />
      )}
      <Footer text={content.footer} page={page} />
    </div>
  )
}
