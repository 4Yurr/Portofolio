import { useState } from 'react'
import { motion as Motion } from 'framer-motion'
import { FaCommentDots, FaDownload, FaGithub, FaLinkedin } from 'react-icons/fa'
import CircularCarousel, { aboutPhotos } from './CircularCarousel'
import { navigateToSection } from './PageTransition'

const containerVariants = {
  hidden: { opacity: 0, y: 22, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.1,
      delayChildren: 0.15,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
}

const Utama = () => {
  const [zoomed, setZoomed] = useState(false)

  return (
    <section className="hero-container" id="about-me">
      <Motion.div
        className="hero-card"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false, amount: 0.15 }}
      >
        <div className="hero-text-section" data-nav-content>
          <Motion.p variants={itemVariants} data-nav-heading className="hero-eyebrow">
            ABOUT ME
          </Motion.p>
          <Motion.h1 variants={itemVariants} className="hero-title">
            Hi, I&apos;m <span className="hero-name-gradient">Yuraddin</span>
          </Motion.h1>
          <Motion.p variants={itemVariants} className="hero-role">
            Computer Engineering Student &amp; Full-Stack Developer
          </Motion.p>
          <Motion.p variants={itemVariants} className="hero-description">
            Mahasiswa S1 Teknik Komputer Universitas Syiah Kuala yang berfokus pada pengembangan
            aplikasi web modern, Artificial Intelligence, Computer Vision, dan sistem tertanam
            (IoT).
          </Motion.p>
          <Motion.div variants={itemVariants} className="hero-buttons">
            <div className="hero-button-row">
              <a href="/CV.pdf" download="CV_Yuraddin.pdf" className="btn-primary hero-button">
                <FaDownload aria-hidden="true" />
                Download CV
              </a>
              <a
                href="https://github.com/4Yurr"
                target="_blank"
                rel="noreferrer"
                className="btn-outline hero-button"
              >
                <FaGithub aria-hidden="true" />
                GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/yuraddin-b0302b2aa/"
                target="_blank"
                rel="noreferrer"
                className="btn-outline hero-button"
              >
                <FaLinkedin aria-hidden="true" />
                LinkedIn
              </a>
            </div>
            <div className="hero-button-row">
              <a
                href="#contact"
                className="hero-contact-button"
                onClick={(e) => {
                  e.preventDefault()
                  navigateToSection('contact')
                }}
              >
                <FaCommentDots aria-hidden="true" />
                Contact Me
              </a>
            </div>
          </Motion.div>
        </div>

        <Motion.div variants={itemVariants} className="hero-visual-section">
          <div
            className="hero-carousel"
            data-zoomed={zoomed || undefined}
            onKeyDown={event => {
              if (event.key === ' ' || event.key === 'Enter') setZoomed(true)
              if (event.key === 'Escape') setZoomed(false)
            }}
            onKeyUp={event => {
              if (event.key === ' ' || event.key === 'Enter') setZoomed(false)
            }}
            onBlur={() => setZoomed(false)}
          >
            <CircularCarousel
              items={aboutPhotos}
              preset="cylinder"
              intro="rise"
              cardWidth={248}
              curve={zoomed ? 0 : 1}
              tilt={-5}
              perspective={2500}
              autoplay={zoomed ? 'off' : 'drift'}
              pauseOnHover={false}
              parallax={zoomed ? 0 : 0.3}
              focusOnClick={false}
              onHoldChange={setZoomed}
            />
          </div>
        </Motion.div>
      </Motion.div>

      <a
        href="#tech-stack"
        className="scroll-indicator"
        aria-label="Scroll ke Tech Stack"
        onClick={(e) => {
          e.preventDefault()
          navigateToSection('tech-stack')
        }}
      >
        <span className="scroll-mouse">
          <span className="scroll-dot" />
        </span>
      </a>
    </section>
  )
}

export default Utama
