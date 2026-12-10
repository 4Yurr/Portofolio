import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion as Motion } from 'framer-motion'
import { useLang } from '../data/portfolioLang'
import { scrollToSection, TRANSITION_EVENT } from './sectionNavigation'
import { animateSection, SECTION_META } from './sectionMotion'

const EASE = [0.42, 0, 0.2, 1]

export function PageTransitionOverlay() {
  const lang = useLang()
  const langRef = useRef(lang)
  const [transition, setTransition] = useState(null)

  useEffect(() => {
    langRef.current = lang
  }, [lang])

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const contents = document.querySelectorAll('.site-main > section > [data-nav-content]')
    const running = new Map()
    const visible = new Set()
    let navigating = false
    let jumpTimer
    let pauseTimer
    let endTimer
    let lastScrollY = window.scrollY
    let direction = 1
    let homeMounted = false

    const trackScrollDirection = () => {
      const scrollY = window.scrollY
      if (scrollY !== lastScrollY) direction = scrollY < lastScrollY ? -1 : 1
      lastScrollY = scrollY
    }

    const cancelSection = (section) => {
      if (!section) return
      running.get(section)?.forEach((anim) => anim.cancel())
      running.delete(section)
    }

    const playSection = (section, mode, dir, baseDelay = 0) => {
      if (!section || motionPreference.matches) return
      cancelSection(section)
      const anims = animateSection(section, { mode, direction: dir, baseDelay })
      if (anims.length) running.set(section, anims)
    }

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const section = entry.target.parentElement
        if (!section) continue

        if (!entry.isIntersecting) {
          visible.delete(section)
          if (!navigating) cancelSection(section)
          continue
        }

        const alreadyVisible = visible.has(section)
        visible.add(section)

        // Initial page load at #home uses Utama's mount entrance.
        if (section.id === 'home' && !homeMounted) {
          homeMounted = true
          continue
        }

        if (alreadyVisible || navigating || motionPreference.matches) continue
        playSection(section, 'scroll', direction)
      }
    }, { rootMargin: '0px 0px -4% 0px' })

    contents.forEach((content) => observer.observe(content))

    const handleTransition = (event) => {
      const { id, focus } = event.detail
      const section = document.getElementById(id)
      if (!section) return

      window.clearTimeout(jumpTimer)
      window.clearTimeout(pauseTimer)
      window.clearTimeout(endTimer)

      const rect = section.getBoundingClientRect()
      const sameSection = Math.abs(rect.top) < 140
      const up = rect.top < 0
      const meta = SECTION_META[id]
      const isEn = langRef.current === 'EN'
      const label = meta ? (isEn ? meta.labelEn : meta.labelId) : id
      const code = meta?.code ?? ''

      navigating = true
      homeMounted = true
      setTransition({ phase: 'cover', up, sameSection, id, code, label })

      jumpTimer = window.setTimeout(() => {
        scrollToSection(id, { focus })
        lastScrollY = window.scrollY
        visible.clear()
        visible.add(section)
        // Stage tap animation while the veil is still fully closed so elements never flash before animating.
        playSection(section, 'tap', up ? -1 : 1, 340)

        pauseTimer = window.setTimeout(() => {
          setTransition((prev) => (prev ? { ...prev, phase: 'reveal' } : null))
        }, 140)
      }, 660)

      endTimer = window.setTimeout(() => {
        navigating = false
        setTransition(null)
      }, 1700)
    }

    const stopAll = () => running.forEach((_, section) => cancelSection(section))

    motionPreference.addEventListener('change', stopAll)
    window.addEventListener('scroll', trackScrollDirection, { passive: true })
    window.addEventListener(TRANSITION_EVENT, handleTransition)
    return () => {
      window.clearTimeout(jumpTimer)
      window.clearTimeout(pauseTimer)
      window.clearTimeout(endTimer)
      observer.disconnect()
      stopAll()
      motionPreference.removeEventListener('change', stopAll)
      window.removeEventListener('scroll', trackScrollDirection)
      window.removeEventListener(TRANSITION_EVENT, handleTransition)
    }
  }, [])

  const coverEdge = transition?.sameSection
    ? 'inset(0 100% 0 0)'
    : transition?.up
      ? 'inset(100% 0 0 0)'
      : 'inset(0 0 100% 0)'
  const revealEdge = transition?.sameSection
    ? 'inset(0 0 0 100%)'
    : transition?.up
      ? 'inset(0 0 100% 0)'
      : 'inset(100% 0 0 0)'
  const covering = transition?.phase === 'cover'

  return (
    <AnimatePresence>
      {transition && (
        <Motion.div
          key="page-transition-veil"
          className="page-transition-veil"
          initial={{ opacity: 0, clipPath: coverEdge }}
          animate={
            covering
              ? { opacity: 1, clipPath: 'inset(0 0 0% 0)' }
              : { opacity: 0, clipPath: revealEdge }
          }
          exit={{ opacity: 0 }}
          transition={{ duration: covering ? 0.65 : 0.85, ease: EASE }}
          aria-hidden="true"
        >
          <div className="page-transition-line" />
          <Motion.div
            className="page-transition-readout"
            initial={{ opacity: 0, y: transition.up ? -14 : 14, scale: 0.96 }}
            animate={
              covering
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: transition.up ? 14 : -14, scale: 1.03 }
            }
            transition={{ duration: covering ? 0.5 : 0.6, ease: EASE }}
          >
            {transition.code && <span className="page-transition-code">{transition.code}</span>}
            <span className="page-transition-sep">/</span>
            <span className="page-transition-label">{transition.label}</span>
          </Motion.div>
        </Motion.div>
      )}
    </AnimatePresence>
  )
}
