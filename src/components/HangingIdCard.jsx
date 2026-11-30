import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

const PROFILE_IMAGE = '/logoo.png'
const ANCHOR = new THREE.Vector3(0, 4.5, 0)
const REST_POSITION = new THREE.Vector3(0, 0.2, 0)
const DROP_START_Y = 6.5
const HOOK_OFFSET_Y = 1.18
const DRAG_PLANE = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0)
const Z_AXIS = new THREE.Vector3(0, 0, 1)

const DROP_GRAVITY = 12
const BOUNCE = 0.24
const SPRING_X = 26
const SPRING_Y = 34
const SPRING_DAMPING = 4.4
const ANGULAR_SPRING = 16
const ANGULAR_DAMPING = 3.2
const DRAG_LIMIT_X = 2.4
const DRAG_LIMIT_Y_MIN = -1.5
const DRAG_LIMIT_Y_MAX = 1.5

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + width, y, x + width, y + height, radius)
  ctx.arcTo(x + width, y + height, x, y + height, radius)
  ctx.arcTo(x, y + height, x, y, radius)
  ctx.arcTo(x, y, x + width, y, radius)
  ctx.closePath()
}

function drawCover(ctx, image, x, y, width, height) {
  const imageWidth = image.naturalWidth || image.width
  const imageHeight = image.naturalHeight || image.height
  const scale = Math.max(width / imageWidth, height / imageHeight)
  const sourceWidth = width / scale
  const sourceHeight = height / scale
  ctx.drawImage(
    image,
    (imageWidth - sourceWidth) / 2,
    (imageHeight - sourceHeight) / 2,
    sourceWidth,
    sourceHeight,
    x,
    y,
    width,
    height,
  )
}

function drawCardFace(ctx, photo) {
  ctx.clearRect(0, 0, 512, 720)
  ctx.save()
  roundedRect(ctx, 0, 0, 512, 720, 36)
  ctx.clip()

  const background = ctx.createLinearGradient(0, 0, 512, 720)
  background.addColorStop(0, '#0d1728')
  background.addColorStop(0.52, '#102b45')
  background.addColorStop(1, '#07111d')
  ctx.fillStyle = background
  ctx.fillRect(0, 0, 512, 720)

  const glow = ctx.createRadialGradient(390, 130, 10, 390, 130, 280)
  glow.addColorStop(0, 'rgba(34, 211, 238, 0.24)')
  glow.addColorStop(1, 'rgba(34, 211, 238, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, 512, 720)

  ctx.fillStyle = '#67e8f9'
  ctx.font = '800 34px "Segoe UI", Arial, sans-serif'
  ctx.fillText('YURR.', 42, 68)
  ctx.fillStyle = '#64748b'
  ctx.font = '700 14px "Segoe UI", Arial, sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText('ID // 001', 470, 66)
  ctx.textAlign = 'left'

  ctx.fillStyle = '#cbd5e1'
  ctx.font = '700 16px "Segoe UI", Arial, sans-serif'
  ctx.fillText('COMPUTER ENGINEERING — USK', 42, 120)

  const centerX = 256
  const centerY = 312
  const radius = 112
  ctx.save()
  ctx.beginPath()
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2)
  ctx.clip()
  if (photo) {
    drawCover(ctx, photo, centerX - radius, centerY - radius, radius * 2, radius * 2)
  } else {
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2)
    ctx.fillStyle = '#67e8f9'
    ctx.font = '800 72px "Segoe UI", Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('YR', centerX, centerY + 26)
    ctx.textAlign = 'left'
  }
  ctx.restore()
  ctx.strokeStyle = 'rgba(103, 232, 249, 0.8)'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2)
  ctx.stroke()

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(56, 464)
  ctx.lineTo(456, 464)
  ctx.stroke()

  ctx.fillStyle = '#f8fafc'
  ctx.font = 'italic 800 48px Georgia, serif'
  ctx.fillText('Yuraddin', 56, 536)
  ctx.fillStyle = '#67e8f9'
  ctx.font = '600 17px "Segoe UI", Arial, sans-serif'
  ctx.fillText('Full-Stack Developer', 58, 571)

  ctx.strokeStyle = 'rgba(103, 232, 249, 0.85)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(56, 650)
  ctx.bezierCurveTo(120, 620, 160, 680, 230, 642)
  ctx.bezierCurveTo(300, 606, 350, 666, 456, 628)
  ctx.stroke()
  ctx.fillStyle = '#64748b'
  ctx.font = '700 13px "Segoe UI", Arial, sans-serif'
  ctx.fillText('AUTHORIZED • 2026', 56, 690)

  ctx.restore()
  roundedRect(ctx, 0, 0, 512, 720, 36)
  ctx.strokeStyle = 'rgba(103, 232, 249, 0.45)'
  ctx.lineWidth = 4
  ctx.stroke()
}

function createCardTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 720
  const ctx = canvas.getContext('2d')
  drawCardFace(ctx)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return { ctx, texture }
}

function createLanyardTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 1024
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#080c14'
  ctx.fillRect(0, 0, 128, 1024)
  const stripe = ctx.createLinearGradient(0, 0, 128, 0)
  stripe.addColorStop(0, '#050810')
  stripe.addColorStop(0.5, '#182231')
  stripe.addColorStop(1, '#050810')
  ctx.fillStyle = stripe
  ctx.fillRect(0, 0, 128, 1024)
  ctx.save()
  ctx.translate(64, 0)
  ctx.rotate(Math.PI / 2)
  ctx.fillStyle = '#67e8f9'
  ctx.font = '800 34px "Segoe UI", Arial, sans-serif'
  for (let x = -140; x < 1100; x += 190) {
    ctx.fillText('YURR.DEV •', x, 11)
  }
  ctx.restore()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  return texture
}

const HangingIdCard = () => {
  const lanyardRef = useRef(null)
  const cardRef = useRef(null)
  const hookRef = useRef(new THREE.Vector3())

  const physicsRef = useRef({
    position: new THREE.Vector3(REST_POSITION.x, DROP_START_Y, REST_POSITION.z),
    velocity: new THREE.Vector3(),
    angle: -0.12,
    angularVelocity: 0.5,
    landed: false,
  })

  const dragRef = useRef({
    active: false,
    pointerId: null,
    target: new THREE.Vector3(),
    pointer: new THREE.Vector3(),
    offset: new THREE.Vector3(),
    lastPoint: new THREE.Vector3(),
    moved: false,
    startedAt: 0,
  })

  const lanyardTexture = useMemo(createLanyardTexture, [])
  const card = useMemo(createCardTexture, [])

  useEffect(() => {
    let cancelled = false
    const loader = new THREE.TextureLoader()
    loader.load(
      PROFILE_IMAGE,
      (texture) => {
        if (!cancelled && texture.image) {
          drawCardFace(card.ctx, texture.image)
          card.texture.needsUpdate = true
        }
        texture.dispose()
      },
      undefined,
      () => {},
    )

    const releaseDrag = () => {
      dragRef.current.active = false
      dragRef.current.pointerId = null
    }
    window.addEventListener('blur', releaseDrag)

    return () => {
      cancelled = true
      window.removeEventListener('blur', releaseDrag)
      document.body.style.cursor = 'auto'
      card.texture.dispose()
      lanyardTexture.dispose()
    }
  }, [card, lanyardTexture])

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 1 / 30)
    const physics = physicsRef.current
    const drag = dragRef.current

    if (drag.active) {
      const previousX = physics.position.x
      const previousY = physics.position.y
      const previousAngle = physics.angle

      physics.position.x = drag.target.x
      physics.position.y = drag.target.y
      physics.velocity.x = THREE.MathUtils.clamp((physics.position.x - previousX) / dt, -12, 12)
      physics.velocity.y = THREE.MathUtils.clamp((physics.position.y - previousY) / dt, -12, 12)

      const targetAngle = THREE.MathUtils.clamp(
        -physics.position.x * 0.12 - physics.velocity.x * 0.015,
        -0.5,
        0.5,
      )
      physics.angle = THREE.MathUtils.lerp(physics.angle, targetAngle, 1 - Math.exp(-dt * 10))
      physics.angularVelocity = THREE.MathUtils.clamp(
        (physics.angle - previousAngle) / dt,
        -4,
        4,
      )
    } else {
      if (!physics.landed) {
        physics.velocity.y -= DROP_GRAVITY * dt
        physics.velocity.x *= Math.exp(-0.2 * dt)
        physics.position.addScaledVector(physics.velocity, dt)

        if (physics.position.y <= REST_POSITION.y) {
          physics.position.y =
            REST_POSITION.y + (REST_POSITION.y - physics.position.y) * BOUNCE
          physics.velocity.x *= 0.6
          physics.velocity.y = Math.abs(physics.velocity.y) * BOUNCE
          physics.landed = true
          physics.angularVelocity += physics.position.x >= 0 ? -1.8 : 1.8
        }
      } else {
        physics.velocity.x += (REST_POSITION.x - physics.position.x) * SPRING_X * dt
        physics.velocity.y += (REST_POSITION.y - physics.position.y) * SPRING_Y * dt
        physics.velocity.multiplyScalar(Math.exp(-SPRING_DAMPING * dt))
        physics.position.addScaledVector(physics.velocity, dt)
      }

      physics.angularVelocity -= physics.angle * ANGULAR_SPRING * dt
      physics.angularVelocity *= Math.exp(-ANGULAR_DAMPING * dt)
      physics.angle = THREE.MathUtils.clamp(
        physics.angle + physics.angularVelocity * dt,
        -0.7,
        0.7,
      )
    }

    if (cardRef.current) {
      cardRef.current.position.copy(physics.position)
      cardRef.current.rotation.z = physics.angle
      cardRef.current.rotation.x = THREE.MathUtils.lerp(
        cardRef.current.rotation.x,
        THREE.MathUtils.clamp(physics.velocity.y * 0.012, -0.14, 0.14),
        1 - Math.exp(-dt * 8),
      )
    }

    if (lanyardRef.current) {
      const hook = hookRef.current
        .set(0, HOOK_OFFSET_Y, 0)
        .applyAxisAngle(Z_AXIS, physics.angle)
        .add(physics.position)
      const dx = ANCHOR.x - hook.x
      const dy = ANCHOR.y - hook.y
      const length = Math.max(0.1, Math.hypot(dx, dy))

      lanyardRef.current.position.set((ANCHOR.x + hook.x) / 2, (ANCHOR.y + hook.y) / 2, 0)
      lanyardRef.current.rotation.set(0, 0, Math.atan2(-dx, dy))
      lanyardRef.current.scale.set(1, length, 1)
      lanyardTexture.repeat.set(1, Math.max(1, length / 3.25))
    }
  })

  const toDragPoint = (event, point) => {
    if (!event.ray.intersectPlane(DRAG_PLANE, point)) point.copy(event.point)
    return point
  }

  const handlePointerOver = (event) => {
    event.stopPropagation()
    if (!dragRef.current.active) document.body.style.cursor = 'grab'
  }

  const handlePointerOut = () => {
    if (!dragRef.current.active) document.body.style.cursor = 'auto'
  }

  const handlePointerDown = (event) => {
    event.stopPropagation()
    const drag = dragRef.current
    if (drag.active) return

    toDragPoint(event, drag.pointer)
    drag.target.copy(drag.pointer)
    drag.active = true
    drag.pointerId = event.pointerId
    drag.offset.set(
      physicsRef.current.position.x - drag.pointer.x,
      physicsRef.current.position.y - drag.pointer.y,
      0,
    )
    drag.lastPoint.copy(drag.pointer)
    drag.moved = false
    drag.startedAt = performance.now()
    physicsRef.current.landed = true

    event.target.setPointerCapture?.(event.pointerId)
    document.body.style.cursor = 'grabbing'
  }

  const handlePointerMove = (event) => {
    const drag = dragRef.current
    if (!drag.active || event.pointerId !== drag.pointerId) return
    event.stopPropagation()

    toDragPoint(event, drag.pointer)
    drag.target.set(
      THREE.MathUtils.clamp(drag.pointer.x + drag.offset.x, -DRAG_LIMIT_X, DRAG_LIMIT_X),
      THREE.MathUtils.clamp(drag.pointer.y + drag.offset.y, DRAG_LIMIT_Y_MIN, DRAG_LIMIT_Y_MAX),
      0,
    )

    if (drag.lastPoint.distanceTo(drag.pointer) > 0.06) drag.moved = true
    drag.lastPoint.copy(drag.pointer)
  }

  const handlePointerUp = (event) => {
    const drag = dragRef.current
    if (!drag.active || event.pointerId !== drag.pointerId) return
    event.stopPropagation()

    if (event.target.hasPointerCapture?.(event.pointerId)) {
      event.target.releasePointerCapture(event.pointerId)
    }

    const isQuickClick = !drag.moved && performance.now() - drag.startedAt < 350
    drag.active = false
    drag.pointerId = null
    document.body.style.cursor = 'grab'

    if (isQuickClick) {
      physicsRef.current.angularVelocity += event.point.x >= 0 ? 2.6 : -2.6
    }
  }

  const handlePointerCancel = (event) => {
    const drag = dragRef.current
    if (!drag.active || event.pointerId !== drag.pointerId) return
    event.stopPropagation()
    drag.active = false
    drag.pointerId = null
    document.body.style.cursor = 'grab'
  }

  return (
    <>
      <mesh ref={lanyardRef} position={[0, 2.35, 0]}>
        <planeGeometry args={[0.27, 1]} />
        <meshStandardMaterial map={lanyardTexture} side={THREE.DoubleSide} roughness={0.85} />
      </mesh>

      <group
        ref={cardRef}
        position={[0, DROP_START_Y, 0]}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
      >
        <group position={[0, HOOK_OFFSET_Y, 0]}>
          <mesh position={[0, 0, 0.03]}>
            <torusGeometry args={[0.085, 0.025, 10, 28]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.11, 0.03]}>
            <boxGeometry args={[0.12, 0.18, 0.06]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.25} />
          </mesh>
        </group>

        <RoundedBox args={[1.62, 2.28, 0.09]} radius={0.09} smoothness={4}>
          <meshStandardMaterial color="#0b1220" metalness={0.3} roughness={0.35} />
        </RoundedBox>
        <mesh position={[0, 0, 0.052]}>
          <planeGeometry args={[1.57, 2.23]} />
          <meshBasicMaterial map={card.texture} transparent toneMapped={false} />
        </mesh>
      </group>
    </>
  )
}

export default HangingIdCard
