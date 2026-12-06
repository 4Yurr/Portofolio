import { useEffect, useRef } from 'react'

const POINT_COUNT = 420
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

const buildSphere = () => {
  const points = new Float32Array(POINT_COUNT * 3)

  for (let index = 0; index < POINT_COUNT; index += 1) {
    const y = 1 - (index / (POINT_COUNT - 1)) * 2
    const ringRadius = Math.sqrt(Math.max(0, 1 - y * y))
    const theta = GOLDEN_ANGLE * index

    points[index * 3] = Math.cos(theta) * ringRadius
    points[index * 3 + 1] = y
    points[index * 3 + 2] = Math.sin(theta) * ringRadius
  }

  return points
}

const ParticleSphere = () => {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const context = canvas.getContext('2d')
    if (!context) return undefined

    const points = buildSphere()
    const offsets = new Float32Array(POINT_COUNT * 2)
    const velocities = new Float32Array(POINT_COUNT * 2)

    const view = { width: 0, height: 0, dpr: 1 }
    const pointer = { x: 0, y: 0, active: false }
    const shock = { active: false, x: 0, y: 0, started: 0 }
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

    let reduced = motionQuery.matches
    let visible = true
    let frame = 0
    let lastTime = performance.now()
    let rotationY = 0.45
    let rotationX = -0.16

    const draw = (now) => {
      const { width, height, dpr } = view
      if (!width || !height) return

      const delta = Math.min((now - lastTime) / 1000, 1 / 30)
      lastTime = now

      if (!reduced) {
        rotationY += delta * 0.16
        rotationX = -0.16 + Math.sin(now * 0.00018) * 0.14
      }

      const cosY = Math.cos(rotationY)
      const sinY = Math.sin(rotationY)
      const cosX = Math.cos(rotationX)
      const sinX = Math.sin(rotationX)

      const radius = Math.min(width, height) * 0.34
      const centerX = width / 2
      const centerY = height / 2
      const repulsionRadius = Math.min(width, height) * 0.22
      const repulsionForce = Math.min(width, height) * 0.05

      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      context.clearRect(0, 0, width, height)

      const shockElapsed = shock.active ? (now - shock.started) / 1000 : 1
      if (shock.active && shockElapsed > 0.95) shock.active = false

      const waveRadius = shockElapsed * Math.min(width, height) * 1.15
      const waveBand = Math.min(width, height) * 0.16

      for (let index = 0; index < POINT_COUNT; index += 1) {
        const baseX = points[index * 3]
        const baseY = points[index * 3 + 1]
        const baseZ = points[index * 3 + 2]

        const rotatedX = baseX * cosY + baseZ * sinY
        const rotatedZ = -baseX * sinY + baseZ * cosY
        const rotatedY = baseY * cosX - rotatedZ * sinX
        const depthZ = baseY * sinX + rotatedZ * cosX

        const depth = (depthZ + 1) / 2
        const perspective = 0.78 + depth * 0.34
        const offsetX = offsets[index * 2]
        const offsetY = offsets[index * 2 + 1]
        const screenX = centerX + rotatedX * radius * perspective + offsetX
        const screenY = centerY + rotatedY * radius * perspective + offsetY

        let targetX = 0
        let targetY = 0

        if (pointer.active) {
          const dx = screenX - pointer.x
          const dy = screenY - pointer.y
          const distance = Math.hypot(dx, dy)

          if (distance < repulsionRadius && distance > 0.001) {
            const falloff = 1 - distance / repulsionRadius
            targetX = (dx / distance) * falloff * falloff * repulsionForce
            targetY = (dy / distance) * falloff * falloff * repulsionForce
          }
        }

        let velocityX = velocities[index * 2]
        let velocityY = velocities[index * 2 + 1]
        const stiffness = 46
        const damping = 9

        velocityX += ((targetX - offsetX) * stiffness - velocityX * damping) * delta
        velocityY += ((targetY - offsetY) * stiffness - velocityY * damping) * delta

        let shockBoost = 0

        if (shock.active) {
          const dx = screenX - shock.x
          const dy = screenY - shock.y
          const distance = Math.hypot(dx, dy) || 0.001
          const bandDistance = Math.abs(distance - waveRadius)

          if (bandDistance < waveBand) {
            const strength =
              (1 - bandDistance / waveBand) * (1 - shockElapsed / 0.95)
            velocityX += (dx / distance) * strength * 1600 * delta
            velocityY += (dy / distance) * strength * 1600 * delta
            shockBoost = strength * 0.5
          }
        }

        const nextOffsetX = offsetX + velocityX * delta
        const nextOffsetY = offsetY + velocityY * delta

        offsets[index * 2] = nextOffsetX
        offsets[index * 2 + 1] = nextOffsetY
        velocities[index * 2] = velocityX
        velocities[index * 2 + 1] = velocityY

        const hue = 196 + (1 - depth) * 58
        const alpha = Math.min(1, 0.14 + depth * 0.68 + shockBoost)
        const size = 0.7 + depth * 1.5 + shockBoost * 2

        context.beginPath()
        context.fillStyle = `hsla(${hue}, 92%, ${58 + depth * 16}%, ${alpha})`
        context.arc(screenX, screenY, size, 0, Math.PI * 2)
        context.fill()
      }
    }

    const loop = (now) => {
      frame = requestAnimationFrame(loop)
      if (visible) draw(now)
    }

    const host = canvas.parentElement ?? canvas

    const resize = () => {
      const width = host.clientWidth
      const height = host.clientHeight
      if (!width || !height) return

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      if (view.width === width && view.height === height && view.dpr === dpr) return

      view.width = width
      view.height = height
      view.dpr = dpr
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)

      if (reduced) {
        lastTime = performance.now()
        draw(performance.now())
      }
    }

    const handlePointerMove = (event) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = event.clientX - rect.left
      pointer.y = event.clientY - rect.top
      pointer.active = true
    }

    const handlePointerLeave = () => {
      pointer.active = false
    }

    const handlePointerDown = (event) => {
      if (reduced) return
      const rect = canvas.getBoundingClientRect()
      shock.active = true
      shock.x = event.clientX - rect.left
      shock.y = event.clientY - rect.top
      shock.started = performance.now()
    }

    const handleMotionChange = () => {
      reduced = motionQuery.matches

      if (reduced) {
        cancelAnimationFrame(frame)
        frame = 0
        lastTime = performance.now()
        draw(performance.now())
      } else if (!frame) {
        lastTime = performance.now()
        frame = requestAnimationFrame(loop)
      }
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(host)

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
      },
      { threshold: 0.05 },
    )
    intersectionObserver.observe(canvas)

    canvas.addEventListener('pointermove', handlePointerMove)
    canvas.addEventListener('pointerleave', handlePointerLeave)
    canvas.addEventListener('pointerdown', handlePointerDown)
    motionQuery.addEventListener('change', handleMotionChange)

    resize()
    if (!reduced) frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      canvas.removeEventListener('pointermove', handlePointerMove)
      canvas.removeEventListener('pointerleave', handlePointerLeave)
      canvas.removeEventListener('pointerdown', handlePointerDown)
      motionQuery.removeEventListener('change', handleMotionChange)
    }
  }, [])

  return <canvas ref={canvasRef} className="particle-sphere" aria-hidden="true" />
}

export default ParticleSphere
