import { lazy, Suspense, useEffect, useState } from 'react'
import AvatarErrorBoundary from './AvatarErrorBoundary.jsx'

const AvatarCanvas = lazy(() => import('./AvatarCanvas.jsx'))

function AvatarStage({ activeSection, controlsRef, AvatarComponent, text, theme }) {
  const [speaking, setSpeaking] = useState(false)

  useEffect(() => {
    if (!speaking) return
    const timer = window.setTimeout(() => setSpeaking(false), 3500)
    return () => window.clearTimeout(timer)
  }, [speaking])

  return (
    <div
      className="avatar-stage rounded-4 border shadow-sm"
      data-active-section={activeSection}
    >
      {AvatarComponent ? (
        <>
          <div className="avatar-render-surface" role="img" aria-label={text.alt[theme]}>
            <AvatarErrorBoundary message={text.unavailable}>
              <Suspense fallback={<div className="p-4 text-body-secondary">{text.loading}</div>}>
                <AvatarCanvas
                  AvatarComponent={AvatarComponent}
                  theme={theme}
                  activeSection={activeSection}
                  controlsRef={controlsRef}
                  unavailableText={text.unavailable}
                />
              </Suspense>
            </AvatarErrorBoundary>
          </div>
          <button
            type="button"
            className="avatar-trigger"
            aria-label={text.greet}
            aria-expanded={speaking}
            onClick={() => setSpeaking(open => !open)}
            onKeyDown={event => {
              if (event.key === 'Escape') setSpeaking(false)
            }}
          />
          <div role="status">
            {speaking && <span className="avatar-bubble">{text.greeting}</span>}
          </div>
        </>
      ) : (
        <div className="avatar-placeholder d-flex flex-column align-items-center justify-content-center text-center p-4">
          <span className="text-body-secondary small fw-semibold text-uppercase mb-2">{text.title}</span>
          <p className="text-body-secondary mb-0">{text.description}</p>
        </div>
      )}
    </div>
  )
}

export default AvatarStage
