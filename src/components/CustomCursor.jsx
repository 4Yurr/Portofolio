import { useEffect, useRef, useState } from 'react'
import { motion as Motion, useMotionValue, useSpring } from 'framer-motion'

const springConfig = { stiffness: 650, damping: 35, mass: 0.2 }
const interactiveCursors = ['pointer', 'grab', 'grabbing']
const calmPalette = ['#E0FBFF', '#F8FAFC', '#A5F3FC']
const hoverPalette = ['#38BDF8', '#FDE68A', '#7DD3FC']
const MAX_PARTICLES = 65

// Pre-render sprite bintang & dot agar tidak menghitung shadowBlur tiap frame
const createSpriteCache = () => {
  const cache = new Map()
  const allColors = [...new Set([...calmPalette, ...hoverPalette])]
  const size = 32
  const half = size / 2

  allColors.forEach((color) => {
    // 1. Sprite Bintang
    const starCanvas = document.createElement('canvas')
    starCanvas.width = size
    starCanvas.height = size
    const sCtx = starCanvas.getContext('2d')
    sCtx.translate(half, half)
    sCtx.fillStyle = color
    sCtx.shadowColor = color
    sCtx.shadowBlur = 6
    sCtx.beginPath()
    for (let i = 0; i < 8; i += 1) {
      const r = i % 2 === 0 ? 5 : 1.3
      const angle = (Math.PI / 4) * i - Math.PI / 2
      if (i === 0) sCtx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r)
      else sCtx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r)
    }
    sCtx.closePath()
    sCtx.fill()
    cache.set(`star-${color}`, starCanvas)

    // 2. Sprite Dot
    const dotCanvas = document.createElement('canvas')
    dotCanvas.width = size
    dotCanvas.height = size
    const dCtx = dotCanvas.getContext('2d')
    dCtx.translate(half, half)
    dCtx.fillStyle = color
    dCtx.shadowColor = color
    dCtx.shadowBlur = 5
    dCtx.beginPath()
    dCtx.arc(0, 0, 3, 0, Math.PI * 2)
    dCtx.fill()
    cache.set(`dot-${color}`, dotCanvas)
  })

  return cache
}

const CustomCursor = () => {
  const canvasRef = useRef(null)
  const hoverRef = useRef(false)
  const visibleRef = useRef(false)
  const mouseX = useMotionValue(-100)
  const mouseY = useMotionValue(-100)
  const x = useSpring(mouseX, springConfig)
  const y = useSpring(mouseY, springConfig)

  const [enabled] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches,
  )
  const [visible, setVisible] = useState(false)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    if (!enabled) return undefined

    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d', { alpha: true })
    const sprites = createSpriteCache()

    let width = window.innerWidth
    let height = window.innerHeight
    let frameId = 0
    let isRunning = false
    let lastTime = performance.now()
    let lastSpawn = null
    const particles = []

    const resize = () => {
      // DPR 1.25 sudah sangat tajam untuk partikel kecil tapi jauh lebih ringan
      const ratio = Math.min(window.devicePixelRatio || 1, 1.25)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    const startLoop = () => {
      if (isRunning) return
      isRunning = true
      lastTime = performance.now()
      frameId = requestAnimationFrame(render)
    }

    const spawnTrail = (cx, cy, dx, dy) => {
      const palette = hoverRef.current ? hoverPalette : calmPalette
      const count = Math.min(Math.max(1, Math.floor(Math.hypot(dx, dy) / 10)), 2)
      const normalX = -dy
      const normalY = dx
      const normalLength = Math.hypot(normalX, normalY) || 1

      for (let i = 0; i < count; i += 1) {
        if (particles.length >= MAX_PARTICLES) particles.shift()
        const spread = (Math.random() - 0.5) * 10
        const color = palette[Math.floor(Math.random() * palette.length)]
        const kind = Math.random() < 0.65 ? 'star' : 'dot'

        particles.push({
          x: cx + (normalX / normalLength) * spread + (Math.random() - 0.5) * 3,
          y: cy + (normalY / normalLength) * spread + (Math.random() - 0.5) * 3,
          vx: (Math.random() - 0.5) * 14 - dx * 1.4,
          vy: (Math.random() - 0.5) * 14 - dy * 1.4 - 6,
          scale: 0.45 + Math.random() * 0.45,
          rotation: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 2.4,
          life: 0,
          ttl: 0.55 + Math.random() * 0.25,
          phase: Math.random() * Math.PI * 2,
          sprite: sprites.get(`${kind}-${color}`),
        })
      }
      startLoop()
    }

    const spawnBurst = (cx, cy) => {
      const palette = hoverRef.current ? hoverPalette : calmPalette
      const total = 8

      for (let i = 0; i < total; i += 1) {
        if (particles.length >= MAX_PARTICLES) particles.shift()
        const angle = (Math.PI * 2 * i) / total + Math.random() * 0.2
        const speed = 28 + Math.random() * 24
        const color = palette[Math.floor(Math.random() * palette.length)]

        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          scale: 0.45 + Math.random() * 0.35,
          rotation: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 3,
          life: 0,
          ttl: 0.55 + Math.random() * 0.15,
          phase: Math.random() * Math.PI * 2,
          sprite: sprites.get(`star-${color}`),
        })
      }
      startLoop()
    }

    const handleMove = (event) => {
      const cx = event.clientX
      const cy = event.clientY
      mouseX.set(cx)
      mouseY.set(cy)

      if (!visibleRef.current) {
        visibleRef.current = true
        setVisible(true)
      }

      if (lastSpawn && Math.hypot(cx - lastSpawn.x, cy - lastSpawn.y) > 5) {
        spawnTrail(cx, cy, cx - lastSpawn.x, cy - lastSpawn.y)
      }
      lastSpawn = { x: cx, y: cy }

      // Gunakan event.target langsung (jauh lebih ringan daripada elementFromPoint)
      const target = event.target instanceof Element ? event.target : null
      const nextHovered =
        Boolean(target?.closest('a, button, [role="button"], input, select, textarea')) ||
        interactiveCursors.includes(document.body.style.cursor) ||
        interactiveCursors.includes(target?.style?.cursor)

      if (hoverRef.current !== nextHovered) {
        hoverRef.current = nextHovered
        setHovered(nextHovered)
      }
    }

    const handleDown = (event) => {
      if (!visibleRef.current) {
        visibleRef.current = true
        setVisible(true)
      }
      spawnBurst(event.clientX, event.clientY)
    }

    const handleLeave = () => {
      visibleRef.current = false
      setVisible(false)
      lastSpawn = null
    }

    function render(now) {
      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      ctx.clearRect(0, 0, width, height)

      if (particles.length === 0) {
        isRunning = false
        return
      }

      ctx.globalCompositeOperation = 'lighter'

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i]
        p.life += dt
        if (p.life >= p.ttl) {
          particles.splice(i, 1)
          continue
        }

        const drag = Math.exp(-1.8 * dt)
        p.vx *= drag
        p.vy = p.vy * drag - 4 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.rotation += p.spin * dt

        const progress = p.life / p.ttl
        const twinkle = 0.6 + 0.4 * Math.sin(now * 0.012 + p.phase)
        const alpha = Math.max(0, (1 - progress) ** 1.4 * twinkle)
        const currentScale = p.scale * (1 - progress * 0.6)

        ctx.save()
        ctx.globalAlpha = alpha
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rotation)
        ctx.scale(currentScale, currentScale)
        ctx.drawImage(p.sprite, -16, -16)
        ctx.restore()
      }

      ctx.globalCompositeOperation = 'source-over'
      frameId = requestAnimationFrame(render)
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', handleMove, { passive: true })
    window.addEventListener('pointerdown', handleDown, { passive: true })
    document.addEventListener('mouseleave', handleLeave)

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerdown', handleDown)
      document.removeEventListener('mouseleave', handleLeave)
    }
  }, [enabled, mouseX, mouseY])

  if (!enabled) return null

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 99998,
        }}
      />

      <Motion.div
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          x,
          y,
          width: 14,
          height: 14,
          margin: '-7px 0 0 -7px',
          opacity: visible ? 1 : 0,
          pointerEvents: 'none',
          zIndex: 99999,
          willChange: 'transform',
        }}
        animate={{ scale: hovered ? 1.35 : 1 }}
        transition={springConfig}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M7 0 L8.5 5.5 L14 7 L8.5 8.5 L7 14 L5.5 8.5 L0 7 L5.5 5.5 Z"
            fill="#E0FBFF"
          />
        </svg>
      </Motion.div>
    </>
  )
}

export default CustomCursor