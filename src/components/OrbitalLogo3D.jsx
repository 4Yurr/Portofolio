import { useEffect, useId, useRef, useState } from 'react'
import { motion as Motion, useInView } from 'framer-motion'
import { FiX } from 'react-icons/fi'
import { useLang } from '../data/portfolioLang'

const identity = {
  ID: {
    hint: 'Geser untuk memutar · Klik untuk menjelajahi',
    keys: 'Gunakan tombol panah untuk memutar.',
    close: 'Tutup identitas logo',
    description: 'Logo YURR. merupakan monogram personal yang merepresentasikan identitas Yuraddin melalui bentuk huruf yang saling terhubung. Desain modern dan minimalis ini mencerminkan integrasi teknologi, eksplorasi, dan pengembangan berkelanjutan.',
    values: ['Identitas', 'Integrasi', 'Pertumbuhan'],
  },
  EN: {
    hint: 'Drag to rotate · Click to explore',
    keys: 'Use the arrow keys to rotate.',
    close: 'Close logo identity',
    description: 'The YURR. logo is Yuraddin’s personal monogram, built from interconnected letterforms. Its modern, minimal design reflects technology integration, exploration, and continuous growth.',
    values: ['Identity', 'Integration', 'Growth'],
  },
}

const DRAG_THRESHOLD = 6
const EASE = [0.22, 1, 0.36, 1]
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function mapLogo(from, to, scale = 1) {
  const x = from.left + from.width / 2 - to.left - to.width / 2
  const y = from.top + from.height / 2 - to.top - to.height / 2
  return `translate(${x}px, ${y}px) scale(${from.width / to.width * scale})`
}

export default function OrbitalLogo3D({ label }) {
  const slot = useRef(null)
  const dialog = useRef(null)
  const logo = useRef(null)
  const viewport = useRef(null)
  const scene = useRef(null)
  const pointer = useRef(null)
  const ignoreClick = useRef(false)
  const outsidePress = useRef(false)
  const travel = useRef(null)
  const closing = useRef(false)
  const [expanded, setExpanded] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const id = useId()
  const copy = identity[useLang()]
  const entered = useInView(slot, { once: true, margin: '160px' })
  const reduced = prefersReducedMotion()

  useEffect(() => {
    if (!entered) return
    const container = viewport.current
    let cancelled = false

    import('./orbitalLogoScene').then(({ mountOrbitalLogo }) => {
      if (!cancelled) scene.current = mountOrbitalLogo(container)
    }).catch(() => {
      // The static logo stays available if WebGL cannot initialize.
    })

    return () => {
      cancelled = true
      scene.current?.dispose()
      scene.current = null
      travel.current?.cancel()
    }
  }, [entered])

  function animateLogo(keyframes, duration) {
    travel.current = logo.current.animate(keyframes, { duration, easing: `cubic-bezier(${EASE.join(',')})` })
    return travel.current
  }

  function openIdentity(event) {
    const pointerClick = event.detail !== 0 || event.nativeEvent.pointerType
    if (dialog.current.open || (pointerClick && ignoreClick.current)) return
    const from = logo.current.getBoundingClientRect()
    dialog.current.showModal()
    setDialogOpen(true)
    setExpanded(true)
    if (prefersReducedMotion()) return

    const to = logo.current.getBoundingClientRect()
    animateLogo([
      { transform: mapLogo(from, to) },
      { transform: mapLogo(from, to, 1.06), offset: 0.14 },
      { transform: 'none' },
    ], 720)
  }

  async function closeIdentity() {
    const panel = dialog.current
    if (!panel.open || closing.current) return

    closing.current = true
    setExpanded(false)
    const from = logo.current.getBoundingClientRect()
    travel.current?.cancel()
    if (!prefersReducedMotion()) {
      const position = logo.current.getBoundingClientRect()
      const destination = slot.current.getBoundingClientRect()
      try {
        await animateLogo([
          { transform: mapLogo(from, position) },
          { transform: mapLogo(from, position), offset: 0.19 },
          { transform: mapLogo(destination, position) },
        ], 660).finished
      } catch {
        if (!panel.isConnected) return
      }
    }

    panel.close()
    closing.current = false
    setDialogOpen(false)
    logo.current.focus({ preventScroll: true })
  }

  function pointerDown(event) {
    if (!event.isPrimary || event.button !== 0) return
    ignoreClick.current = false
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp, dragging: false }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function pointerMove(event) {
    const gesture = pointer.current
    if (event.pointerId !== gesture?.id) return
    const dx = event.clientX - gesture.x
    const dy = event.clientY - gesture.y
    if (!dx && !dy) return

    if (!gesture.dragging) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return
      gesture.dragging = true
      event.currentTarget.dataset.dragging = ''
      scene.current?.startDrag()
    }
    scene.current?.moveDrag(dx, dy, Math.max(0.008, (event.timeStamp - gesture.time) / 1000))
    gesture.x = event.clientX
    gesture.y = event.clientY
    gesture.time = event.timeStamp
  }

  function pointerEnd(event) {
    const gesture = pointer.current
    if (event.pointerId !== gesture?.id) return
    const released = event.type === 'pointerup'
    ignoreClick.current = !released || gesture.dragging
      || Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) >= DRAG_THRESHOLD
    pointer.current = null
    delete event.currentTarget.dataset.dragging
    if (gesture.dragging) scene.current?.endDrag(released && event.timeStamp - gesture.time <= 90)
  }

  return (
    <div className="about-logo-slot" ref={slot}>
      <dialog
        className="mark-dialog"
        ref={dialog}
        role={dialogOpen ? undefined : 'presentation'}
        aria-labelledby={`${id}-title`}
        data-expanded={expanded}
        onCancel={event => { event.preventDefault(); closeIdentity() }}
        onPointerDown={event => { outsidePress.current = event.target === event.currentTarget }}
        onClick={event => {
          if (event.target === event.currentTarget && outsidePress.current) closeIdentity()
        }}
      >
        <div className="mark-panel">
          <div className="mark-glass" aria-hidden="true" />
          <button className="mark-close" type="button" aria-label={copy.close} onClick={closeIdentity}>
            <FiX aria-hidden="true" />
          </button>
          <button
            className="about-logo"
            ref={logo}
            type="button"
            aria-label={label}
            aria-haspopup={dialogOpen ? undefined : 'dialog'}
            aria-describedby={dialogOpen ? `${id}-keys` : `${id}-hint ${id}-keys`}
            onClick={openIdentity}
            onPointerDown={pointerDown}
            onPointerMove={pointerMove}
            onPointerUp={pointerEnd}
            onPointerCancel={pointerEnd}
            onLostPointerCapture={pointerEnd}
            onKeyDown={event => scene.current?.rotateWithKeys(event)}
          >
            <span className="about-logo-scene" ref={viewport}>
              <img src="/logoo.png" alt="" loading="lazy" draggable={false} />
            </span>
            <span className="about-logo-hint" id={`${id}-hint`}>{copy.hint}</span>
            <span className="mark-sr-only" id={`${id}-keys`}>{copy.keys}</span>
          </button>
          <Motion.div
            className="mark-copy"
            initial={false}
            animate={{ opacity: expanded ? 1 : 0, y: expanded || reduced ? 0 : 9 }}
            transition={{ duration: reduced ? 0 : expanded ? 0.4 : 0.18, delay: expanded && !reduced ? 0.29 : 0, ease: EASE }}
          >
            <p className="mark-label">PERSONAL IDENTITY / 01</p>
            <h3 id={`${id}-title`}>Behind the <span>Mark.</span></h3>
            <p className="mark-description">{copy.description}</p>
            <ul className="mark-values" role="list">
              {copy.values.map(value => <li key={value}>{value}</li>)}
            </ul>
          </Motion.div>
        </div>
      </dialog>
    </div>
  )
}
