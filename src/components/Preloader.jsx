import { useEffect, useState } from 'react'
import { motion as Motion } from 'framer-motion'

const BOOT_DURATION_MS = 1200
const EXIT_DELAY_MS = 320

const Preloader = ({ onComplete }) => {
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    document.body.classList.add('preloader-active')

    const startedAt = performance.now()
    let frame = 0

    const tick = (now) => {
      const ratio = Math.min(1, (now - startedAt) / BOOT_DURATION_MS)
      setProgress(Math.round(ratio * 100))

      if (ratio < 1) {
        frame = requestAnimationFrame(tick)
      } else {
        setReady(true)
      }
    }

    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      document.body.classList.remove('preloader-active')
    }
  }, [])

  useEffect(() => {
    if (!ready) return undefined
    const timer = window.setTimeout(onComplete, EXIT_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [onComplete, ready])

  const status =
    progress >= 100
      ? 'READY.'
      : progress > 62
        ? 'CALIBRATING INTERFACE...'
        : 'INITIALIZING ENVIRONMENT...'

  return (
    <Motion.div
      className="preloader-screen"
      initial={{ y: 0 }}
      animate={{ y: 0 }}
      exit={{ y: '-100%', transition: { duration: 0.58, ease: [0.76, 0, 0.24, 1] } }}
      aria-label="Loading portfolio"
      role="status"
      aria-live="polite"
    >
      <div className="preloader-frame">
        <div className="preloader-topline">
          <span>YURR.MY.ID</span>
          <span>BOOT SEQUENCE // 01</span>
        </div>

        <div className="preloader-center">
          <div className="preloader-geometry" aria-hidden="true">
            <span />
          </div>
          <p className="preloader-percentage">
            {String(progress).padStart(2, '0')}
            <span>%</span>
          </p>
          <p className="preloader-status">{status}</p>
          <div
            className="preloader-progress"
            role="progressbar"
            aria-label="Portfolio loading progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <Motion.div
              className="preloader-progress-fill"
              animate={{ scaleX: progress / 100 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
            />
          </div>
        </div>

        <div className="preloader-bottomline">
          <span>PORTFOLIO SYSTEM</span>
          <span>{ready ? 'READY' : 'INITIALIZING'}</span>
        </div>
      </div>
    </Motion.div>
  )
}

export default Preloader
