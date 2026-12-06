import { motion as Motion } from 'framer-motion'
import { Canvas } from '@react-three/fiber'
import { FaCommentDots, FaDownload, FaGithub, FaLinkedin } from 'react-icons/fa'
import HangingIdCard from './HangingIdCard'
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
  return (
    <section className="hero-container" id="about-me">
      <Motion.div
        className="hero-card"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false, amount: 0.15 }}
      >
        <div className="hero-text-section">
          <Motion.p variants={itemVariants} className="hero-eyebrow">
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
          <div className="hero-lanyard-canvas">
            <Canvas
              dpr={[1, 2]}
              camera={{ position: [0, 0, 6.4], fov: 38 }}
              gl={{ antialias: true, alpha: true }}
              style={{ touchAction: 'pan-y' }}
              onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
            >
              <ambientLight intensity={0.85} color="#e2e8f0" />
              <directionalLight position={[3, 5, 5]} intensity={1.35} color="#f8fafc" />
              <pointLight position={[-2.5, 1.5, 2.5]} color="#38bdf8" intensity={3.5} distance={8} />
              <pointLight position={[2.5, -1, 2]} color="#818cf8" intensity={2.5} distance={8} />
              <spotLight position={[-3, 4, 3]} angle={0.5} penumbra={1} intensity={0.75} color="#38bdf8" />
              <HangingIdCard />
            </Canvas>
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
