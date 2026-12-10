import { useEffect, useState } from 'react'
import { motion as Motion } from 'framer-motion'
import { navigateToSection } from './sectionNavigation'

const navItems = [
  { target: 'home', labelEn: 'Home', labelId: 'Home' },
  { target: 'about-me', labelEn: 'About Me', labelId: 'About Me' },
  { target: 'tech-stack', labelEn: 'Tech Stack', labelId: 'Tech Stack' },
  { target: 'works', labelEn: 'Work', labelId: 'Karya' },
  { target: 'experience', labelEn: 'Organization & Experience', labelId: 'Organisasi & Pengalaman' },
  { target: 'achievements', labelEn: 'Achievement', labelId: 'Achievement' },
  { target: 'contact', labelEn: 'Contact', labelId: 'Kontak' },
]

const pillSpring = { duration: 0.7, ease: [0.4, 0, 0.2, 1] }

const Navigasi = () => {
  const [active, setActive] = useState('home')
  const [lang, setLang] = useState('ID')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  useEffect(() => {
    setActive('home')

    const sections = navItems.map(item => document.getElementById(item.target)).filter(Boolean)
    const navbar = document.querySelector('.navbar')
    const updateActive = () => {
      const line = navbar.getBoundingClientRect().bottom + 21
      const section = sections.findLast(el => el.getBoundingClientRect().top <= line)
      if (section) setActive(section.id)
    }

    window.addEventListener('scroll', updateActive, { passive: true })
    window.addEventListener('resize', updateActive)
    return () => {
      window.removeEventListener('scroll', updateActive)
      window.removeEventListener('resize', updateActive)
    }
  }, [])

  const toggleLanguage = () => {
    const targetLang = lang === 'ID' ? 'EN' : 'ID'
    setLang(targetLang)
    document.documentElement.lang = targetLang === 'EN' ? 'en' : 'id'

    const googleSelect = document.querySelector('.goog-te-combo')
    if (!googleSelect) return

    googleSelect.value = targetLang === 'EN' ? 'en' : 'id'
    googleSelect.dispatchEvent(new Event('change'))
  }

  const handleNavClick = (event, target) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    setActive(target)
    setMenuOpen(false)
    navigateToSection(target, { focus: menuOpen || event.detail === 0 })
  }

  return (
    <nav className="navbar" aria-label="Navigasi utama">
      <Motion.a
        href="#home"
        className="nav-logo"
        translate="no"
        whileTap={{ scale: 0.94 }}
        onClick={(e) => handleNavClick(e, 'home')}
      >
        YURR<span>.</span>
      </Motion.a>

      <ul
        id="primary-navigation"
        className={`nav-menu notranslate${menuOpen ? ' is-open' : ''}`}
        translate="no"
      >
        {navItems.map((item, index) => {
          const isActive = active === item.target
          return (
            <li key={item.target} style={{ '--nav-i': index }}>
              <Motion.a
                href={`#${item.target}`}
                className={isActive ? 'nav-active' : ''}
                aria-current={isActive ? 'location' : undefined}
                whileTap={{ scale: 0.94 }}
                onClick={(e) => handleNavClick(e, item.target)}
              >
                {isActive && (
                  <Motion.span
                    layoutId="nav-active-pill"
                    className="nav-active-pill"
                    transition={pillSpring}
                    aria-hidden="true"
                  />
                )}
                <span className="nav-link-text">
                  {lang === 'EN' ? item.labelEn : item.labelId}
                </span>
              </Motion.a>
            </li>
          )
        })}
      </ul>

      <Motion.button
        type="button"
        className="lang-switcher notranslate"
        onClick={toggleLanguage}
        translate="no"
        aria-label="Ganti bahasa"
        whileTap={{ scale: 0.93 }}
      >
        <span className={lang === 'ID' ? 'active-lang' : ''}>ID</span>
        <span className="lang-divider">/</span>
        <span className={lang === 'EN' ? 'active-lang' : ''}>EN</span>
      </Motion.button>

      <Motion.button
        type="button"
        className={`nav-toggle${menuOpen ? ' is-open' : ''}`}
        onClick={() => setMenuOpen((open) => !open)}
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        aria-label={
          menuOpen
            ? lang === 'EN' ? 'Close menu' : 'Tutup menu'
            : lang === 'EN' ? 'Open menu' : 'Buka menu'
        }
        whileTap={{ scale: 0.92 }}
      >
        <span className="nav-toggle-bar" aria-hidden="true" />
        <span className="nav-toggle-bar" aria-hidden="true" />
      </Motion.button>
    </nav>
  )
}

export default Navigasi
