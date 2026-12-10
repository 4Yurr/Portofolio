import { useRef } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { useLang } from '../data/portfolioLang'
import portrait from '../assets/Profil.png'
import ArcDock from './ArcDock'
import './AboutEditorial.css'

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
  return <section ref={section} id="home" className="ae-home notranslate" translate="no" data-entered={entered} aria-labelledby="ae-name">
    <div className="ae-inner" data-nav-content>
      <div className="ae-poster">
        <div className="ae-stage" onPointerMove={point} onPointerLeave={e => { delete e.currentTarget.dataset.pointing; e.currentTarget.style.removeProperty('--dx'); e.currentTarget.style.removeProperty('--dy') }}>
          <h1 id="ae-name" data-nav-heading aria-label="Yuraddin">{Array.from('YURADDIN', (letter, i) => <span key={i} aria-hidden="true" style={{ '--i': i }}>{letter}</span>)}</h1>
          <div className="ae-portrait"><img src={portrait} alt={en ? 'Portrait of Yuraddin' : 'Potret Yuraddin'} /></div>
          <span className="ae-ring" aria-hidden="true" />
        </div>
        <div className="ae-intro">
          <p className="ae-greeting">Hi, I'm Yuraddin</p>
          <h2>Full-Stack Developer</h2>
          <p className="ae-specialty">Software &amp; Technology Enthusiast</p>
          <p className="ae-study">{en ? 'Computer Engineering Student' : 'Mahasiswa Teknik Komputer'}</p>
          <p className="ae-summary">{en
            ? 'I enjoy building applications, exploring technology, and developing practical digital solutions that address real-world needs.'
            : 'Saya senang membangun aplikasi, mengeksplorasi teknologi, dan mengembangkan solusi digital yang fungsional serta bermanfaat untuk kebutuhan nyata.'}</p>
        </div>
        <ArcDock en={en} entered={entered} reduced={reduced} />
      </div>
    </div>
  </section>
}
