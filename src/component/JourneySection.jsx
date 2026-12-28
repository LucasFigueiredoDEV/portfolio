import { useHydrated } from '../useHydrated.js'
import { useState } from 'react'

export default function JourneySection({ heading, journey }) {
  const [count, setVisibleCount] = useState(1)
  const visibleCount = useHydrated() ? count : journey.entries.length

  return (
    <>
      <h2 className="journey-heading section-heading fw-bold text-center mb-5">{heading}</h2>
      <ol className="journey-list list-unstyled mb-0" id="journey-entries">
        {journey.entries.slice(0, visibleCount).map(entry => (
          <li className={`journey-entry ${entry.current ? 'is-current' : 'is-previous'}`} key={entry.id}>
            <h3 className="h5 mb-2">{entry.role} <span className="journey-period">— {entry.period}</span></h3>
            <p className="mb-2">{journey.companyLabel} {entry.company}</p>
            <p className="text-body-secondary mb-3">{entry.summary}</p>
            {entry.highlights?.map(highlight => (
              <div className="journey-highlight mb-3" key={highlight.title}>
                <h4 className="h6 fw-semibold mb-1">{highlight.title}</h4>
                <p className="text-body-secondary mb-0">{highlight.description}</p>
              </div>
            ))}
          </li>
        ))}
      </ol>
      {visibleCount < journey.entries.length && (
        <button className="btn btn-outline-secondary rounded-pill align-self-start mt-4 px-4"
          type="button" aria-controls="journey-entries"
          onClick={() => setVisibleCount(count => count + 1)}>
          {journey.loadMore}
        </button>
      )}
    </>
  )
}
