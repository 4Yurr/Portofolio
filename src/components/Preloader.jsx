import { useEffect, useLayoutEffect, useState } from 'react'
import { motion as Motion, useReducedMotion } from 'framer-motion'

const LOADING_DURATION_MS = 1200
const WELCOME_DURATION_MS = 2000

const Preloader = ({ onComplete }) => {
  const [showWelcome, setShowWelcome] = useState(false)
  const reduced = useReducedMotion()

  useEffect(() => {
    document.body.classList.add('preloader-active')
    return () => document.body.classList.remove('preloader-active')
  }, [])

  useLayoutEffect(() => {
    const next = showWelcome ? onComplete : () => setShowWelcome(true)
    const duration = showWelcome ? WELCOME_DURATION_MS : reduced ? 160 : LOADING_DURATION_MS
    const timer = window.setTimeout(next, duration)
    return () => window.clearTimeout(timer)
  }, [onComplete, reduced, showWelcome])

  return (
    <div className="preloader-screen" role="status">
      {showWelcome ? (
        <p className="preloader-welcome" lang="en">Welcome to <span>Yuraddin’s Portfolio</span></p>
      ) : (
        <div className="preloader-center">
          <p className="preloader-status" lang="en">Loading</p>
          <div className="preloader-progress" aria-hidden="true">
            <Motion.div
              className="preloader-progress-fill"
              initial={reduced ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: reduced ? 0 : LOADING_DURATION_MS / 1000, ease: 'easeOut' }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default Preloader
