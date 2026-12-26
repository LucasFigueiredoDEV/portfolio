import { lazy, useEffect, useLayoutEffect, useRef } from 'react'
import AvatarStage from './component/avatar/AvatarStage.jsx'
import LanguageSelector from './component/LanguageSelector.jsx'
import ThemeToggle from './component/ThemeToggle.jsx'
import HomeIntro from './component/HomeIntro.jsx'
import AboutSection from './component/AboutSection.jsx'
import TechStack from './component/TechStack.jsx'
import ContactSection from './component/ContactSection.jsx'
import Footer from './component/Footer.jsx'
import JourneySection from './component/JourneySection.jsx'
import ProjectsSection from './component/ProjectsSection.jsx'
import { useAvatarControls } from './component/avatar/useAvatarControls.js'
import { translations } from './locales/translations.js'
import { useLanguage } from './locales/useLanguage.js'
import { useTheme } from './theme/useTheme.js'

const Avatar = lazy(() => import('./component/avatar/Avatar.jsx'))

function App() {
  const headerRef = useRef(null)
  const { activeSection, controlsRef, contentRef, onContact, projectHandlers } = useAvatarControls()
  const [language, setLanguage] = useLanguage()
  const [theme, toggleTheme] = useTheme()
  const content = translations[language]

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
    <div className="app-shell">
      <header className="sticky-top border-bottom bg-body" ref={headerRef}>
        <div className="container portfolio-container py-3 d-flex flex-wrap justify-content-between align-items-center gap-3">
          <span className="fw-semibold">{content.siteTitle}</span>
          <nav className="d-flex flex-wrap align-items-center gap-2 ms-auto" aria-label={content.navigationLabel}>
            <div className="d-flex flex-wrap gap-2 gap-md-3 me-2">
              {content.sections.map(({ id, title }) => (
                <a className={`section-link text-decoration-none${activeSection === id ? ' is-active' : ''}`}
                  onClick={id === 'contato' ? onContact : undefined}
                  href={'#' + id} key={id} aria-current={activeSection === id ? 'location' : undefined}>
                  {title}
                </a>
              ))}
            </div>
            <ThemeToggle theme={theme} onToggle={toggleTheme} text={content.theme} />
            <LanguageSelector
              language={language}
              label={content.languageSelectorLabel}
              onChange={setLanguage}
            />
          </nav>
        </div>
      </header>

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
            <div className="avatar-column">
              <AvatarStage
                AvatarComponent={Avatar}
                theme={theme}
                activeSection={activeSection}
                controlsRef={controlsRef}
                text={content.avatar}
              />
            </div>
          </div>
        </div>
      </main>
      <Footer text={content.footer} />
    </div>
  )
}

export default App
