import { useEffect, useId, useRef, useState } from 'react'

const options = [
  { code: 'pt-BR', name: 'Português (Brasil)', flag: '/flags/brasil.png', emoji: '🇧🇷' },
  { code: 'en-US', name: 'English (US)', flag: '/flags/eua.png', emoji: '🇺🇸' },
]

function Flag({ option }) {
  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => setImageFailed(false), [option.flag])

  return imageFailed ? (
    <span className="language-flag-emoji" aria-hidden="true">{option.emoji}</span>
  ) : (
    <img
      alt=""
      className="language-flag"
      onError={() => setImageFailed(true)}
      src={option.flag}
    />
  )
}

function LanguageSelector({ language, label, onChange }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const menuId = useId()
  const selected = options.find((option) => option.code === language) ?? options[0]

  useEffect(() => {
    if (!open) return

    const closeOutside = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  return (
    <div className="dropdown flex-shrink-0" ref={rootRef}>
      <button
        aria-controls={menuId}
        aria-expanded={open}
        aria-label={label + ': ' + selected.name}
        className="btn header-control dropdown-toggle d-flex align-items-center gap-2"
        onClick={() => setOpen((value) => !value)}
        ref={triggerRef}
        type="button"
      >
        <Flag option={selected} />
        <span className="language-name">{selected.name}</span>
      </button>
      <ul className={'dropdown-menu dropdown-menu-end' + (open ? ' show' : '')} id={menuId}>
        {options.map((option) => (
          <li key={option.code}>
            <button
              aria-current={language === option.code ? 'true' : undefined}
              className="dropdown-item d-flex align-items-center gap-2"
              lang={option.code}
              onClick={() => {
                onChange(option.code)
                setOpen(false)
                triggerRef.current?.focus()
              }}
              type="button"
            >
              <Flag option={option} />
              <span>{option.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default LanguageSelector
