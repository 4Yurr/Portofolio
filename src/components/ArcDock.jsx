import { createElement, useId } from 'react'
import { motion as Motion } from 'framer-motion'
import { FiDownload, FiGithub, FiLinkedin, FiMail, FiMapPin } from 'react-icons/fi'
import { navigateToSection } from './sectionNavigation'

const curve = 'M24 10 C190 54 190 190 24 234'
const stops = [14, 38, 62, 86]
const gapRadius = 9
const arcMask = [
  ...stops.flatMap((stop, index) => [stop - gapRadius - (index ? stops[index - 1] + gapRadius : 0), 2 * gapRadius]),
  100 - stops.at(-1) - gapRadius,
].join(' ')
const ease = [0.22, 1, 0.36, 1]

function goToContact(event) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  navigateToSection('contact', { focus: true })
}

export default function ArcDock({ en, entered, reduced }) {
  const id = useId()
  const actions = [
    { id: 'github', label: 'GitHub', icon: FiGithub, href: 'https://github.com/4Yurr', target: '_blank', rel: 'noreferrer' },
    { id: 'linkedin', label: 'LinkedIn', icon: FiLinkedin, href: 'https://www.linkedin.com/in/yuraddin-b0302b2aa/', target: '_blank', rel: 'noreferrer' },
    { id: 'contact', label: en ? 'Contact me' : 'Hubungi Saya', icon: FiMail, href: '#contact', onClick: goToContact },
    { id: 'cv', label: en ? 'Download CV' : 'Unduh CV', icon: FiDownload, href: '/CV.pdf', download: 'CV_Yuraddin.pdf' },
  ]
  const visible = entered || reduced

  return (
    <div className="ae-details">
      <div className="ae-dock-space">
        <nav className="ae-dock" aria-label={en ? 'Portfolio links' : 'Tautan portofolio'} style={{ '--dock-curve': `path("${curve}")` }}>
          <svg className="ae-dock-line" viewBox="0 0 216 244" width="216" height="244" aria-hidden="true">
            <defs>
              <linearGradient id={`${id}-fade`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
                <stop offset="18%" stopColor="currentColor" stopOpacity=".65" />
                <stop offset="82%" stopColor="currentColor" stopOpacity=".65" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
              <mask id={`${id}-gaps`} x="0" y="0" width="216" height="244" maskUnits="userSpaceOnUse">
                <path d={curve} pathLength="100" fill="none" stroke="white" strokeWidth="14" strokeDasharray={arcMask} />
              </mask>
            </defs>
            <Motion.path
              className="ae-dock-arc"
              d={curve}
              stroke={`url(#${id}-fade)`}
              mask={`url(#${id}-gaps)`}
              initial={false}
              animate={{ pathLength: visible ? 1 : 0 }}
              transition={{ duration: reduced ? 0 : 0.95, ease }}
            />
          </svg>
          <span className="ae-dock-light" aria-hidden="true" />
          <ul className="ae-dock-actions" role="list">
            {actions.map(({ id: action, label, icon, ...link }, index) => (
              <Motion.li
                key={action}
                style={{ '--dock-stop': `${stops[index]}%` }}
                initial={false}
                animate={{ opacity: visible ? 1 : 0 }}
                transition={{ duration: reduced ? 0 : 0.38, delay: reduced ? 0 : 0.16 + index * 0.095, ease }}
              >
                <a {...link} aria-label={label}>
                  {createElement(icon, { 'aria-hidden': true })}
                </a>
                <span className="ae-dock-tooltip" aria-hidden="true"><span>{label}</span></span>
              </Motion.li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="ae-meta">
        <span><FiMapPin aria-hidden="true" />Aceh, Indonesia</span>
        <span className="ae-availability">Open to Collaboration</span>
      </p>
    </div>
  )
}
