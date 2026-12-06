import { useRef } from 'react'
import { motion as Motion, useScroll, useSpring, useTransform } from 'framer-motion'
import OrbitalNode from './OrbitalNode'

const screenVariants = {
  hidden: { opacity: 0 },
  ready: {
    opacity: 1,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
}

const textVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
}

function IntroScreen() {
  const homeRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: homeRef,
    offset: ['start start', 'end start'],
  })
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 })
  const textY = useTransform(smoothProgress, [0, 1], [0, -60])
  const textOpacity = useTransform(smoothProgress, [0, 1], [1, 0.2])
  const visualY = useTransform(smoothProgress, [0, 1], [0, 70])
  const visualScale = useTransform(smoothProgress, [0, 1], [1, 0.96])

  return (
    <Motion.section
      ref={homeRef}
      id="home"
      className="intro-root max-w-7xl mx-auto px-8 lg:px-12"
      aria-label="Home - portofolio Yurr"
      variants={screenVariants}
      initial="hidden"
      animate="ready"
    >
      <div className="intro-glow intro-glow-teal" aria-hidden="true" />
      <div className="intro-vignette" aria-hidden="true" />

      <Motion.div className="intro-grid" variants={textVariants} initial="hidden" animate="visible">
        <Motion.div className="intro-left" style={{ y: textY, opacity: textOpacity }}>
          <Motion.div className="intro-status" variants={itemVariants}>
            YURR.MY.ID // FULL STACK DEVELOPER
          </Motion.div>
          <Motion.div className="intro-kicker" variants={itemVariants}>
            FULL STACK
          </Motion.div>
          <Motion.h1 className="intro-title" variants={itemVariants}>
            DEVELOPER
          </Motion.h1>
          <Motion.p className="intro-serif intro-serif-small" variants={itemVariants}>
            Designing &amp; crafting
          </Motion.p>
          <Motion.p className="intro-serif intro-serif-big" variants={itemVariants}>
            Interfaces
          </Motion.p>
        </Motion.div>

        <Motion.div
          className="intro-right"
          style={{ y: visualY, scale: visualScale }}
        >
          <OrbitalNode />
        </Motion.div>
      </Motion.div>
    </Motion.section>
  )
}

export default IntroScreen
