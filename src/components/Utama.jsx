import { useRef } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { FiArrowDown, FiDownload, FiGithub, FiLinkedin, FiMail } from 'react-icons/fi'
import { useLang } from '../data/portfolioLang'
import portrait from '../assets/Profil.png'
import { navigateToSection } from './PageTransition'
import './AboutEditorial.css'

function jump(event, id) {
  event.preventDefault()
  navigateToSection(id)
}

export default function Utama() {
  const lang = useLang()
  const en = lang === 'EN'
  const section = useRef(null)
  const entered = useInView(section, { once: true, amount: 'some' })
  const reduced = useReducedMotion()
  function point(e) {
    if (reduced || e.pointerType !== 'mouse') return
    const stage = e.currentTarget
    const b = stage.getBoundingClientRect()
    const x = e.clientX - b.left, y = e.clientY - b.top
    stage.style.setProperty('--mx', x + 'px')
    stage.style.setProperty('--my', y + 'px')
    stage.style.setProperty('--dx', (x / b.width - 0.5) * 17 + 'px')
    stage.style.setProperty('--dy', (y / b.height - 0.5) * 11 + 'px')
    stage.dataset.pointing = 'true'
  }
  return <section ref={section} id="about-me" className="ae-about" data-entered={entered} aria-labelledby="ae-name">
    <div className="ae-inner" data-nav-content>
      <div className="ae-poster">
        <div className="ae-stage" onPointerMove={point} onPointerLeave={e => { delete e.currentTarget.dataset.pointing; e.currentTarget.style.removeProperty('--dx'); e.currentTarget.style.removeProperty('--dy') }}>
          <h2 id="ae-name" data-nav-heading aria-label="Yuraddin">{Array.from('YURADDIN', (letter, i) => <span key={i} aria-hidden="true" style={{ '--i': i }}>{letter}</span>)}</h2>
          <div className="ae-portrait"><img src={portrait} alt={en ? 'Portrait of Yuraddin' : 'Potret Yuraddin'} /></div>
          <span className="ae-ring" aria-hidden="true" />
        </div>
        <div className="ae-intro">
          <h3>Full-Stack Developer <em>Software &amp; Technology Enthusiast</em></h3>
        </div>
        <div className="ae-details">
          <div className="ae-actions">
            <a href="/CV.pdf" download="CV_Yuraddin.pdf"><FiDownload />{en ? 'Download CV' : 'Unduh CV'}</a>
            <a href="https://github.com/4Yurr" target="_blank" rel="noreferrer"><FiGithub />GitHub</a>
            <a href="https://www.linkedin.com/in/yuraddin-b0302b2aa/" target="_blank" rel="noreferrer"><FiLinkedin />LinkedIn</a>
            <a href="#contact" onClick={e => jump(e, 'contact')}><FiMail />{en ? 'Contact me' : 'Hubungi saya'}</a>
          </div>
        </div>
      </div>
      <a className="ae-next" href="#tech-stack" onClick={e => jump(e, 'tech-stack')}>Tech Stack <FiArrowDown /></a>
    </div>
  </section>
}
