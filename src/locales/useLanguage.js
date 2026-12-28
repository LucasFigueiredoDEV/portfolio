import { useEffect, useState } from 'react'
import { translations } from './translations.js'

const storageKey = 'portfolio-language'

function initialLanguage() {
  if (typeof window === 'undefined') return 'pt-BR'

  try {
    const saved = window.localStorage.getItem(storageKey)
    if (Object.hasOwn(translations, saved)) return saved
  } catch {
    // O seletor continua funcional se o navegador bloquear o armazenamento.
  }

  return window.navigator.language?.toLowerCase().startsWith('pt') ? 'pt-BR' : 'en-US'
}

export function useLanguage(page) {
  const [language, setLanguage] = useState(initialLanguage)

  useEffect(() => {
    document.documentElement.lang = language
    document.title = page ? translations[language].footer[page] : translations[language].documentTitle
    try {
      window.localStorage.setItem(storageKey, language)
    } catch {
      // A preferência permanece ativa durante a sessão atual.
    }
  }, [language, page])

  return [language, setLanguage]
}
