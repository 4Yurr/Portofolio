import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion as Motion } from 'framer-motion'

const TRANSITION_EVENT = 'yurr:section-transition'

export function scrollToSection(id, { focus = false } = {}) {
  const section = document.getElementById(id)
  if (!section) return

  document.querySelector('section[data-nav-selected]')?.removeAttribute('data-nav-selected')
  section.setAttribute('data-nav-selected', '')
  const content = section.querySelector('[data-nav-content]') ?? section.firstElementChild ?? section
  const navbarBottom = document.querySelector('.navbar')?.getBoundingClientRect().bottom ?? 0
  if (window.location.hash !== `#${id}`) {
    window.history.replaceState(null, '', `#${id}`)
  }
  if (focus) {
    const heading = section.querySelector('h1, h2') ?? section
    heading.tabIndex = -1
    heading.focus({ preventScroll: true })
  }
  const landingDelta = () => {
    const bounds = content.getBoundingClientRect()
    const gap = Math.max(20, (window.innerHeight - navbarBottom - bounds.height) / 2)
    return Math.max(section.getBoundingClientRect().top, bounds.top - navbarBottom - gap)
  }
  const top = window.scrollY + landingDelta()
  window.scrollTo({ top: id === 'home' ? 0 : top, behavior: 'instant' })
  if (id === 'home') return
  const landedAt = window.scrollY
  requestAnimationFrame(() => {
    if (window.scrollY !== landedAt || window.location.hash !== `#${id}`) return
    const delta = landingDelta()
    if (Math.abs(delta) > 1) window.scrollBy({ top: delta, behavior: 'instant' })
  })
}

/**
 * Dispatch a smooth enter/exit transition before scrolling to a section id.
 */
export function navigateToSection(targetId, { focus = false } = {}) {
  const id = String(targetId || '').replace(/^#/, '')
  if (!id) return

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
  if (reducedMotion) {
    scrollToSection(id, { focus })
    return
  }

  window.dispatchEvent(new CustomEvent(TRANSITION_EVENT, { detail: { id, focus } }))
}

/**
 * Full-viewport aurora veil that plays an exit-then-enter wipe when switching sections.
 */
export function PageTransitionOverlay() {
  const [phase, setPhase] = useState('idle') // 'idle' | 'exiting' | 'entering'
  const timersRef = useRef([])

  useEffect(() => {
    const clearTimers = () => {
      timersRef.current.forEach((t) => window.clearTimeout(t))
      timersRef.current = []
    }

    const handleTransition = (event) => {
      const targetId = event.detail?.id
      if (!targetId) return

      clearTimers()
      setPhase('exiting')

      const midTimer = window.setTimeout(() => {
        scrollToSection(targetId, { focus: event.detail.focus })
        setPhase('entering')
      }, 220)

      const endTimer = window.setTimeout(() => {
        setPhase('idle')
      }, 540)

      timersRef.current.push(midTimer, endTimer)
    }

    window.addEventListener(TRANSITION_EVENT, handleTransition)
    return () => {
      clearTimers()
      window.removeEventListener(TRANSITION_EVENT, handleTransition)
    }
  }, [])

  return (
    <AnimatePresence>
      {phase !== 'idle' && (
        <Motion.div
          key="page-transition-veil"
          className="page-transition-veil"
          initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
          animate={
            phase === 'exiting'
              ? { opacity: 1, clipPath: 'inset(0 0 0% 0)' }
              : { opacity: 0, clipPath: 'inset(100% 0 0 0)' }
          }
          exit={{ opacity: 0 }}
          transition={{ duration: phase === 'exiting' ? 0.22 : 0.32, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden="true"
        >
          <div className="page-transition-line" />
        </Motion.div>
      )}
    </AnimatePresence>
  )
}
