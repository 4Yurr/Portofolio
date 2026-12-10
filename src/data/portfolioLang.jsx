/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react'

export const LangContext = createContext('ID')
export const useLang = () => useContext(LangContext)

const readLang = () => (document.documentElement.lang === 'en' ? 'EN' : 'ID')

export const LangProvider = ({ children }) => {
  const [lang, setLang] = useState(readLang)

  useEffect(() => {
    const sync = () => setLang((prev) => {
      const next = readLang()
      return prev !== next ? next : prev
    })
    const observer = new MutationObserver(sync)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })
    return () => observer.disconnect()
  }, [])

  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>
}
