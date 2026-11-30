import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion as Motion } from 'framer-motion'

const TRANSITION_EVENT = 'yurr:section-transition'

/**
 * Dispatch a smooth enter/exit transition before scrolling to a section id.
 */
export function navigateToSection(targetId) {
  const id = String(targetId || '').replace(/^#/, '')
  if (!id) return

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
  if (reducedMotion) {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' })
    return
  }

  window.dispatchEvent(new CustomEvent(TRANSITION_EVENT, { detail: { id } }))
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
        const el = document.getElementById(targetId)
        if (el) {
          el.scrollIntoView({ behavior: 'auto', block: 'start' })
        }
        if (window.location.hash !== `#${targetId}`) {
          window.history.replaceState(null, '', `#${targetId}`)
        }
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
