import { useEffect, useId, useRef, useState } from 'react'
import {
  motion as Motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion'
import { useLang } from '../data/portfolioLang.jsx'

const ORBIT_TEXT = 'YURR • CREATIVE DEVELOPER • WELCOME • PORTFOLIO • '

const ORBITS = [
  { rx: 0.42, ry: 0.245, tilt: -8, speed: 0.1, phase: 0.4 },
  { rx: 0.335, ry: 0.195, tilt: 12, speed: -0.13, phase: 2.5 },
  { rx: 0.245, ry: 0.142, tilt: -4, speed: 0.16, phase: 4.6 },
]

const NODES = [
  {
    id: 'vision',
    label: 'AI',
    sublabel: 'Computer Vision',
    accent: '#FF8A00',
    metrics: {
      ID: [
        ['Inti', 'OpenCV'],
        ['Masukan', 'Kamera'],
        ['Keluaran', 'Deteksi'],
      ],
      EN: [
        ['Core', 'OpenCV'],
        ['Input', 'Camera'],
        ['Output', 'Detection'],
      ],
    },
    description: {
      ID: 'Pipeline visi komputer untuk deteksi objek, pelacakan, dan otomasi berbasis citra.',
      EN: 'Computer vision pipelines for object detection, tracking, and image-based automation.',
    },
  },
  {
    id: 'embedded',
    label: 'IoT',
    sublabel: 'Embedded (ESP32)',
    accent: '#FFD08A',
    metrics: {
      ID: [
        ['Inti', 'ESP32'],
        ['Tautan', 'Wi-Fi / MQTT'],
        ['Keluaran', 'Node sensor'],
      ],
      EN: [
        ['Core', 'ESP32'],
        ['Link', 'Wi-Fi / MQTT'],
        ['Output', 'Sensor node'],
      ],
    },
    description: {
      ID: 'Perangkat tertanam yang menghubungkan sensor, aktuator, dan dasbor lewat jaringan lokal.',
      EN: 'Embedded devices that connect sensors, actuators, and dashboards over a local network.',
    },
  },
  {
    id: 'web',
    label: 'WEB',
    sublabel: 'Full-Stack',
    accent: '#FF6B00',
    metrics: {
      ID: [
        ['Inti', 'React + Laravel'],
        ['Data', 'PostgreSQL'],
        ['Keluaran', 'Aplikasi web'],
      ],
      EN: [
        ['Core', 'React + Laravel'],
        ['Data', 'PostgreSQL'],
        ['Output', 'Web app'],
      ],
    },
    description: {
      ID: 'Antarmuka responsif dengan API, basis data, dan alur kerja yang siap dipakai.',
      EN: 'Responsive interfaces backed by APIs, databases, and workflows ready for real use.',
    },
  },
]

const COPY = {
  ID: {
    kicker: 'TELEMETRI NODE',
    statusReady: 'SIAP',
    statusActive: 'AKTIF',
  },
  EN: {
    kicker: 'NODE TELEMETRY',
    statusReady: 'READY',
    statusActive: 'ACTIVE',
  },
}

const OrbitalNode = () => {
  const lang = useLang()
  const copy = COPY[lang] ?? COPY.ID
  const reducedMotion = useReducedMotion()
  const uid = useId().replace(/:/g, '')

  const stageRef = useRef(null)
  const satelliteRefs = useRef([])
  const sizeRef = useRef(0)
  const anglesRef = useRef(ORBITS.map((orbit) => orbit.phase))
  const pausedRef = useRef(false)
  const visibleRef = useRef(true)

  const [hovered, setHovered] = useState(null)
  const [focused, setFocused] = useState(null)
  const [selected, setSelected] = useState(0)
  const [pulseKey, setPulseKey] = useState(0)
  const [inView, setInView] = useState(true)

  const activeIndex = hovered ?? focused ?? selected
  const activeNode = NODES[activeIndex]
  const activeMetrics = activeNode.metrics[lang] ?? activeNode.metrics.ID
  const status =
    hovered !== null || focused !== null ? copy.statusActive : copy.statusReady

  const tiltXRaw = useMotionValue(0)
  const tiltYRaw = useMotionValue(0)
  const tiltX = useSpring(tiltXRaw, { stiffness: 110, damping: 18 })
  const tiltY = useSpring(tiltYRaw, { stiffness: 110, damping: 18 })

  useEffect(() => {
    pausedRef.current = hovered !== null || focused !== null
  }, [focused, hovered])

  useEffect(() => {
    setPulseKey((key) => key + 1)
  }, [activeIndex])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return undefined

    const measure = () => {
      sizeRef.current = stage.clientWidth
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting
        setInView(entry.isIntersecting)
      },
      { threshold: 0.05 },
    )

    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  useAnimationFrame((_, delta) => {
    const stage = stageRef.current
    if (!stage || !visibleRef.current) return

    const size = sizeRef.current || stage.clientWidth
    if (!size) return

    if (!pausedRef.current && !reducedMotion) {
      const step = Math.min(delta, 64) / 1000
      anglesRef.current = anglesRef.current.map(
        (angle, index) => angle + ORBITS[index].speed * step,
      )
    }

    ORBITS.forEach((orbit, index) => {
      const element = satelliteRefs.current[index]
      if (!element) return

      const angle = anglesRef.current[index]
      const tilt = (orbit.tilt * Math.PI) / 180
      const ex = Math.cos(angle) * orbit.rx * size
      const ey = Math.sin(angle) * orbit.ry * size
      const x = ex * Math.cos(tilt) - ey * Math.sin(tilt)
      const y = ex * Math.sin(tilt) + ey * Math.cos(tilt)

      element.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, 0)`
    })
  })

  const handleTilt = (event) => {
    if (reducedMotion) return
    const rect = event.currentTarget.getBoundingClientRect()
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1
    tiltY.set(nx * 8)
    tiltX.set(ny * -8)
  }

  const resetTilt = () => {
    tiltX.set(0)
    tiltY.set(0)
  }

  const activate = (index) => {
    setSelected(index)
    setPulseKey((key) => key + 1)
  }

  return (
    <Motion.div
      className={`orbital-node${inView ? '' : ' is-offscreen'}`}
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      onPointerMove={handleTilt}
      onPointerLeave={() => {
        resetTilt()
        setHovered(null)
      }}
    >
      <div ref={stageRef} className="orbital-stage">
        <Motion.div
          className="orbital-system"
          style={{ rotateX: tiltX, rotateY: tiltY }}
        >
          <svg className="orbital-rings" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
            <defs>
              <path
                id={`${uid}-text-path`}
                d="M200,52 a148,148 0 1,1 -0.1,0"
                fill="none"
              />
            </defs>
            <g className="orbital-ring orbital-ring-a">
              <ellipse cx="200" cy="200" rx="178" ry="104" transform="rotate(-8 200 200)" />
            </g>
            <g className="orbital-ring orbital-ring-b">
              <ellipse cx="200" cy="200" rx="140" ry="80" transform="rotate(12 200 200)" />
            </g>
            <g className="orbital-ring orbital-ring-c">
              <ellipse cx="200" cy="200" rx="100" ry="58" transform="rotate(-4 200 200)" />
            </g>
            <g className="orbital-text-ring">
              <text className="orbital-ring-text">
                <textPath href={`#${uid}-text-path`} startOffset="0">
                  {ORBIT_TEXT.repeat(2)}
                </textPath>
              </text>
            </g>
          </svg>

          <div className="orbital-core" aria-hidden="true">
            <span className="orbital-core-halo" />
            <span className="orbital-core-body" />
            <span key={pulseKey} className="orbital-core-pulse" />
          </div>

          {NODES.map((node, index) => (
            <button
              key={node.id}
              ref={(element) => {
                satelliteRefs.current[index] = element
              }}
              type="button"
              className={`orbital-satellite${activeIndex === index ? ' is-active' : ''}`}
              style={{ '--orbital-node': node.accent }}
              aria-label={`${node.label} ${node.sublabel}`}
              aria-pressed={selected === index}
              onPointerEnter={() => setHovered(index)}
              onPointerLeave={() => {
                setHovered((current) => (current === index ? null : current))
              }}
              onFocus={() => setFocused(index)}
              onBlur={() => setFocused(null)}
              onClick={() => activate(index)}
            >
              <span className="orbital-satellite-dot" aria-hidden="true" />
              <span className="orbital-satellite-label">
                <strong>{node.label}</strong>
                <span>{node.sublabel}</span>
              </span>
            </button>
          ))}
        </Motion.div>
      </div>

      <section
        className="orbital-hud"
        style={{ '--orbital-accent': activeNode.accent }}
        aria-live="polite"
      >
        <div className="orbital-hud-head">
          <span className="orbital-hud-kicker">{copy.kicker}</span>
          <span className="orbital-hud-status">
            <i aria-hidden="true" />
            {status}
          </span>
        </div>

        <h3 className="orbital-hud-title">
          {activeNode.label} <span>/ {activeNode.sublabel}</span>
        </h3>

        <dl className="orbital-hud-metrics">
          {activeMetrics.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <p className="orbital-hud-copy">{activeNode.description[lang] ?? activeNode.description.ID}</p>
      </section>
    </Motion.div>
  )
}

export default OrbitalNode
