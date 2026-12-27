import { useCallback, useEffect, useId, useState } from 'react'
import './DeveloperStats.css'

const initialSleep = 12

// Sentido horário, começando pelo vértice superior. Cada eixo vai de 0 a 100.
const attributes = [
  { id: 'coding', value: 95 },
  { id: 'coffee', value: 99 },
  { id: 'learning', value: 90 },
  { id: 'commits', value: 92 },
  { id: 'debugging', value: 85 },
  { id: 'sleep', value: initialSleep },
].map((attribute, index, all) => {
  const angle = index * 2 * Math.PI / all.length
  return { ...attribute, x: Math.sin(angle), y: -Math.cos(angle) }
})

const rings = [20, 40, 60, 80, 100].map(radius =>
  attributes.map(({ x, y }) => [x * radius, y * radius]).join(' '),
)

function useExpansion() {
  const [motion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)'))
  const [progress, setProgress] = useState(motion.matches ? 1 : 0)
  useEffect(() => {
    if (motion.matches) return
    let frame
    const start = performance.now()
    function animate(now) {
      const t = Math.min(1, Math.max(0, now - start) / 900)
      setProgress(1 - (1 - t) ** 3)
      if (t < 1) frame = requestAnimationFrame(animate)
    }
    function finish() {
      cancelAnimationFrame(frame)
      setProgress(1)
    }
    frame = requestAnimationFrame(animate)
    motion.addEventListener('change', finish, { once: true })
    return () => {
      cancelAnimationFrame(frame)
      motion.removeEventListener('change', finish)
    }
  }, [motion])
  return progress
}

function useSleepLevel(sleeping) {
  const [level, setLevel] = useState(initialSleep)
  const full = level === 100
  useEffect(() => {
    if (!sleeping || full) return
    const timer = window.setInterval(() => setLevel(current => Math.min(100, current + 1)), 1000)
    return () => window.clearInterval(timer)
  }, [sleeping, full])
  return level
}

function sleepColor(level, green) {
  if (level === initialSleep) return 'var(--stats-red)'
  if (level === 100) return green
  if (level <= 50) {
    const amber = (level - initialSleep) / (50 - initialSleep) * 100
    return `color-mix(in srgb, var(--stats-red), var(--stats-amber) ${amber}%)`
  }
  return `color-mix(in srgb, var(--stats-amber), ${green} ${(level - 50) * 2}%)`
}

export default function DeveloperStats({ text, sleeping = false, onInteract }) {
  const prefix = useId()
  const progress = useExpansion()
  const [active, setActive] = useState(null)
  const sleepLevel = useSleepLevel(sleeping)
  const stats = attributes.map(item => item.id === 'sleep' ? { ...item, value: sleepLevel } : item)
  const points = stats.map(({ x, y, value }) => [x * value * progress, y * value * progress])
  const sleepStatus = sleepLevel === 100 ? text.rested : sleeping ? text.recharging
    : sleepLevel < 25 ? text.lowSleep : text.recovered

  const hide = useCallback(() => {
    setActive(null)
    onInteract?.(null)
  }, [onInteract])

  useEffect(() => {
    if (!active) return
    function dismiss(event) {
      if (event.type === 'pointerdown' && event.target.closest('[data-stat]')?.dataset.stat === active) return
      if (event.type === 'pointerdown' || event.key === 'Escape') hide()
    }
    window.addEventListener('blur', hide)
    document.addEventListener('visibilitychange', hide)
    document.addEventListener('keydown', dismiss)
    document.addEventListener('pointerdown', dismiss)
    return () => {
      window.removeEventListener('blur', hide)
      document.removeEventListener('visibilitychange', hide)
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('pointerdown', dismiss)
    }
  }, [active, hide])

  function handlers(id) {
    function show() {
      setActive(id)
      onInteract?.(id)
    }
    return {
      onPointerEnter: event => { if (event.pointerType !== 'touch') show() },
      onPointerLeave: event => { if (event.pointerType !== 'touch') hide() },
      onFocus: event => { if (event.currentTarget.matches(':focus-visible')) show() },
      onBlur: hide,
      onClick: show,
    }
  }

  return (
    <section className="developer-stats rounded-4 border shadow-sm" aria-labelledby={prefix + '-title'}
      style={{
        '--sleep-color': sleepColor(sleepLevel, 'var(--stats-green)'),
        '--sleep-point': sleepColor(sleepLevel, 'var(--stats-line)'),
      }}>
      <div className="stats-heading d-flex align-items-center gap-2">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 20v-3m5 3v-7m5 7v-4m5 4v-9M2 12l6-6 5 4 8-8m-5 0h5v5" />
        </svg>
        <div>
          <h2 className="fs-6 fw-semibold mb-0" id={prefix + '-title'}>{text.title}</h2>
          <p className="text-body-secondary mb-0">{text.subtitle}</p>
        </div>
        <span className="ms-auto text-body-secondary font-monospace">{text.level}</span>
      </div>

      <div className="stats-chart">
        <svg className="stats-radar" viewBox="-100 -100 200 200" aria-hidden="true">
          <g className="stats-grid" fill="none">
            {rings.map(ring => <polygon key={ring} points={ring} />)}
            {attributes.map(({ id, x, y }) => <line key={id} x2={100 * x} y2={100 * y} />)}
          </g>
          <polygon className="stats-area" points={points.join(' ')} />
          {stats.map(({ id, x, y }, index) => (
            <g key={id} data-stat={id} {...handlers(id)}>
              {/* Mantenha o ponteiro sobre o eixo enquanto o ponto de sono se afasta. */}
              {id === 'sleep' && active === id && (
                <line x1={x * initialSleep} y1={y * initialSleep} x2={points[index][0]} y2={points[index][1]}
                  stroke="transparent" strokeWidth="26" strokeLinecap="round" />
              )}
              <circle cx={points[index][0]} cy={points[index][1]} r="13" fill="transparent" />
              <circle cx={points[index][0]} cy={points[index][1]} r={active === id ? 7 : 5} fill="currentColor" />
            </g>
          ))}
        </svg>
        {stats.map(({ id, value }) => (
          <button type="button" key={id} data-stat={id} style={{ gridArea: id }}
            className="stats-attribute" data-active={active === id}
            aria-label={text[id].label + ' ' + value} aria-describedby={prefix + id}
            {...handlers(id)}>
            {text[id].label}
            <strong>{Math.round(value * progress)}</strong>
            <span id={prefix + id} role="tooltip" hidden={active !== id}>{text[id].tip}</span>
          </button>
        ))}
      </div>

      <div className="stats-summary border-top text-body-secondary">
        <div className="d-flex justify-content-between gap-1 flex-wrap">
          <span className="stats-warning">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <rect x="2" y="6" width="17" height="12" rx="2" />
              <path d="M22 10v4" />
              <rect x="4.5" y="8.5" width={12 * sleepLevel / 100} height="7" fill="currentColor" stroke="none" />
            </svg>
            {sleepStatus}
          </span>
          <span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 9h14v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM17 10h2a3 3 0 0 1 0 6h-2M6 3v2m4-3v3m4-2v2" />
            </svg>
            {text.fuel}
          </span>
        </div>
        <p className="text-center mb-0 mt-2">{text.tagline}</p>
      </div>
    </section>
  )
}
