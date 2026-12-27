function ThemeToggle({ theme, onToggle, text }) {
  const dark = theme === 'dark'

  return (
    <button
      aria-label={text.darkMode}
      aria-pressed={dark}
      className="btn header-control d-flex align-items-center gap-2"
      onClick={onToggle}
      title={dark ? text.switchToLight : text.switchToDark}
      type="button"
    >
      {dark ? (
        <svg aria-hidden="true" fill="none" height="18" viewBox="0 0 24 24" width="18">
          <path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg aria-hidden="true" fill="none" height="18" viewBox="0 0 24 24" width="18">
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42M6.35 17.65l-1.42 1.42" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )}
      <span className="d-none d-lg-inline">{dark ? text.dark : text.light}</span>
    </button>
  )
}

export default ThemeToggle
