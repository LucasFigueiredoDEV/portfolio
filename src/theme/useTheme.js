import { useLayoutEffect, useState } from 'react'

const storageKey = 'portfolio-theme'

function initialTheme() {
  if (typeof window === 'undefined') return 'light'

  try {
    const saved = window.localStorage.getItem(storageKey)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // O tema continua funcional se o armazenamento estiver bloqueado.
  }

  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function useTheme() {
  const [theme, setTheme] = useState(initialTheme)

  useLayoutEffect(() => {
    document.documentElement.dataset.bsTheme = theme
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#212529' : '#f8f9fa')

    try {
      window.localStorage.setItem(storageKey, theme)
    } catch {
      // A escolha permanece ativa durante a sessão atual.
    }
  }, [theme])

  const toggleTheme = () => setTheme((current) => current === 'dark' ? 'light' : 'dark')

  return [theme, toggleTheme]
}
