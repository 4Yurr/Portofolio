/**
 * portfolioLang.jsx
 * React JSX LangProvider — polls html[lang] to stay in sync with Navigasi's switcher.
 */

import { createContext, useContext, useEffect, useState } from 'react'

export const LangContext = createContext('ID')
export const useLang = () => useContext(LangContext)

export const LangProvider = ({ children }) => {
  const [lang, setLang] = useState(() =>
    document.documentElement.lang === 'en' ? 'EN' : 'ID'
  )

  useEffect(() => {
    // Poll the html[lang] attribute so we stay in sync with Navigasi's lang switcher
    const interval = setInterval(() => {
      const current = document.documentElement.lang === 'en' ? 'EN' : 'ID'
      setLang((prev) => (prev !== current ? current : prev))
    }, 300)
    return () => clearInterval(interval)
  }, [])

  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>
}
