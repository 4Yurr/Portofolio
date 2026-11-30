import { useEffect, useState } from 'react'
import { motion as Motion } from 'framer-motion'
import { useProgress } from '@react-three/drei'
import { preloadPortfolioAssets } from '../data/portfolioAssets'

const MIN_DISPLAY_MS = 1400
const EXIT_DELAY_MS = 300
const MAX_ASSET_WAIT_MS = 20000

const Preloader = ({ onComplete }) => {
  const { active, errors, item, progress } = useProgress()
  const [minimumElapsed, setMinimumElapsed] = useState(false)
  const [timedOut, setTimedOut] = useState(false)
  const percentage = Math.min(100, Math.max(0, Math.round(progress)))
  const assetName = item?.split('/').pop()?.toUpperCase()
  const assetError = errors.length > 0 && !active
  const status = timedOut
    ? 'ASSET LOAD TIMEOUT // CONTINUING...'
    : assetError
      ? 'ASSET LOAD WARNING // CONTINUING...'
      : active
        ? assetName
          ? `LOADING 3D ASSETS [${assetName}]...`
          : 'INITIALIZING ENVIRONMENT...'
        : progress === 0
          ? 'INITIALIZING ENVIRONMENT...'
          : progress >= 100
            ? minimumElapsed ? 'READY.' : 'CALIBRATING INTERFACE...'
            : 'CALIBRATING INTERFACE...'

  useEffect(() => {
    document.body.classList.add('preloader-active')
    preloadPortfolioAssets()
    const minimumTimer = window.setTimeout(() => setMinimumElapsed(true), MIN_DISPLAY_MS)
    const timeoutTimer = window.setTimeout(() => setTimedOut(true), MAX_ASSET_WAIT_MS)
    return () => {
      window.clearTimeout(minimumTimer)
      window.clearTimeout(timeoutTimer)
      document.body.classList.remove('preloader-active')
    }
  }, [])

  useEffect(() => {
    const assetsSettled = !active && (progress >= 100 || errors.length > 0)
    if (!minimumElapsed || timedOut || !assetsSettled) return undefined

    const exitDelay = assetError ? 1000 : EXIT_DELAY_MS
    const timer = window.setTimeout(onComplete, exitDelay)
    return () => window.clearTimeout(timer)
  }, [active, assetError, errors.length, minimumElapsed, onComplete, progress, timedOut])

  useEffect(() => {
    if (!minimumElapsed || !timedOut) return undefined
    const timer = window.setTimeout(onComplete, 1000)
    return () => window.clearTimeout(timer)
  }, [minimumElapsed, onComplete, timedOut])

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
            {String(percentage).padStart(2, '0')}
            <span>%</span>
          </p>
          <p className="preloader-status">{status}</p>
          <div
            className="preloader-progress"
            role="progressbar"
            aria-label="Portfolio asset loading progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percentage}
          >
            <Motion.div
              className="preloader-progress-fill"
              animate={{ scaleX: percentage / 100 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
            />
          </div>
        </div>

        <div className="preloader-bottomline">
          <span>PORTFOLIO SYSTEM</span>
          <span>{timedOut || assetError ? 'DEGRADED' : !active && progress >= 100 ? 'READY' : 'INITIALIZING'}</span>
        </div>
      </div>
    </Motion.div>
  )
}

export default Preloader
