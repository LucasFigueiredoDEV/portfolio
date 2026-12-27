import { lazy, Suspense } from 'react'
import AvatarErrorBoundary from './AvatarErrorBoundary.jsx'
import { useAvatarGestures } from './useAvatarGestures.js'

const AvatarCanvas = lazy(() => import('./AvatarCanvas.jsx'))

function Gust({ wind, cursor }) {
  const { x, y, angle, distance } = wind
  return (
    <>
      <svg aria-hidden="true" className="avatar-wind" viewBox="0 -36 200 72"
        style={{ rotate: angle + 'rad' }} fill="none" stroke="white" strokeWidth="4" strokeLinecap="round">
        <path pathLength="1" d="M14 -3 Q47 -21 96 -16 T150 -21" />
        <path pathLength="1" d="M18 2 Q55 -4 119 1 T191 -4" />
        <path pathLength="1" d="M13 6 Q55 24 93 18 T137 24" />
      </svg>
      {cursor && (
        <svg aria-hidden="true" className="avatar-blown-cursor" width="23" height="27" viewBox="0 0 23 27"
          style={{
            left: x, top: y,
            '--travel-x': Math.cos(angle) * distance + 'px',
            '--travel-y': Math.sin(angle) * distance + 'px',
          }}>
          <path fill="white" stroke="#14181b" strokeWidth="1.6" strokeLinejoin="round"
            d="M1 1 L20 14 L12 15 L16 24 L11 26 L7 17 L1 23 Z" />
        </svg>
      )}
    </>
  )
}

function AvatarStage({ activeSection, controlsRef, AvatarComponent, sleeping, text, theme }) {
  const { action, cursor, triggerProps } = useAvatarGestures(controlsRef)
  const speaking = action?.type === 'greet'

  return (
    <div
      className="avatar-stage rounded-4 border shadow-sm"
      data-active-section={activeSection}
      data-reaction={action?.type}
    >
      {AvatarComponent ? (
        <>
          <div className="avatar-render-surface" role="img" aria-label={sleeping ? text.sleeping : text.alt[theme]}>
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
            className={cursor ? 'avatar-trigger is-blowing' : 'avatar-trigger'}
            aria-label={text.greet}
            aria-description={text.gestures}
            aria-expanded={speaking}
            {...triggerProps}
          >
            <span className="avatar-face" aria-hidden="true" />
          </button>
          {action?.wind && <Gust wind={action.wind} cursor={cursor} />}
          {sleeping && (
            <div className="avatar-zzz" aria-hidden="true">
              {[0, 1, 2, 3, 4].map(i => <span key={i} style={{ '--step': i }}>Z</span>)}
            </div>
          )}
          <div role="status">
            {speaking && <span className="avatar-bubble">{text.greeting}</span>}
            {action && !speaking && <span className="visually-hidden">{text[action.type]}</span>}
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
