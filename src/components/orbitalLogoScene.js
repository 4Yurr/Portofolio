import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

function pt(x, y) {
  const scale = 1 / 215
  return [(x - 500) * scale, -(y - 500) * scale]
}

function createYRShape() {
  const s = new THREE.Shape()
  const p = (x, y) => pt(x, y)

  s.moveTo(...p(164, 222))
  s.lineTo(...p(246, 222))

  s.bezierCurveTo(...p(286, 222), ...p(306, 248), ...p(340, 294))
  s.bezierCurveTo(...p(374, 340), ...p(398, 378), ...p(416, 378))

  s.bezierCurveTo(...p(436, 378), ...p(462, 340), ...p(496, 294))
  s.bezierCurveTo(...p(532, 246), ...p(566, 222), ...p(622, 222))
  s.lineTo(...p(682, 222))

  s.bezierCurveTo(...p(790, 222), ...p(856, 300), ...p(856, 400))
  s.bezierCurveTo(...p(856, 480), ...p(812, 540), ...p(748, 566))

  s.lineTo(...p(866, 748))
  s.bezierCurveTo(...p(870, 754), ...p(866, 758), ...p(858, 758))
  s.lineTo(...p(768, 758))
  s.bezierCurveTo(...p(758, 758), ...p(750, 752), ...p(742, 742))

  s.lineTo(...p(646, 610))
  s.bezierCurveTo(...p(634, 594), ...p(622, 594), ...p(608, 592))

  s.bezierCurveTo(...p(604, 558), ...p(622, 520), ...p(668, 512))
  s.bezierCurveTo(...p(736, 500), ...p(776, 456), ...p(776, 398))
  s.bezierCurveTo(...p(776, 336), ...p(732, 300), ...p(668, 300))
  s.lineTo(...p(618, 300))

  s.bezierCurveTo(...p(576, 300), ...p(550, 324), ...p(518, 368))
  s.bezierCurveTo(...p(482, 418), ...p(456, 456), ...p(456, 492))
  s.lineTo(...p(456, 608))

  s.bezierCurveTo(...p(456, 634), ...p(438, 646), ...p(416, 646))
  s.bezierCurveTo(...p(394, 646), ...p(376, 634), ...p(376, 608))

  s.lineTo(...p(376, 492))
  s.bezierCurveTo(...p(376, 464), ...p(356, 434), ...p(318, 390))
  s.lineTo(...p(164, 222))

  return s
}

function createUWaveShape() {
  const s = new THREE.Shape()
  const p = (x, y) => pt(x, y)

  s.moveTo(...p(198, 376))

  s.bezierCurveTo(...p(278, 382), ...p(310, 434), ...p(310, 505))
  s.lineTo(...p(310, 598))

  s.bezierCurveTo(...p(310, 662), ...p(354, 692), ...p(414, 692))
  s.bezierCurveTo(...p(468, 692), ...p(502, 654), ...p(502, 598))

  s.lineTo(...p(502, 512))
  s.bezierCurveTo(...p(502, 424), ...p(558, 372), ...p(650, 372))
  s.lineTo(...p(718, 372))

  s.bezierCurveTo(...p(726, 372), ...p(728, 380), ...p(725, 396))
  s.bezierCurveTo(...p(718, 444), ...p(686, 464), ...p(642, 464))
  s.bezierCurveTo(...p(596, 464), ...p(578, 492), ...p(578, 536))
  s.lineTo(...p(578, 598))

  s.bezierCurveTo(...p(578, 706), ...p(506, 768), ...p(408, 768))
  s.bezierCurveTo(...p(298, 768), ...p(220, 698), ...p(220, 592))

  s.lineTo(...p(220, 488))
  s.bezierCurveTo(...p(220, 440), ...p(210, 406), ...p(198, 376))

  return s
}

function createPin() {
  const pin = new THREE.Group()
  const face = new THREE.CylinderGeometry(2.26, 2.26, 0.28, 72)
  face.rotateX(Math.PI / 2)
  const silver = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.3, roughness: 0.22 })
  const bezel = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.92, roughness: 0.15 })
  pin.add(
    new THREE.Mesh(face, silver),
    new THREE.Mesh(new THREE.TorusGeometry(2.27, 0.08, 24, 96), bezel),
  )

  const settings = {
    depth: 0.22,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.035,
    bevelThickness: 0.035,
    curveSegments: 32,
  }
  const mark = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.85, roughness: 0.18 })
  const front = new THREE.Group()
  front.add(
    new THREE.Mesh(new THREE.ExtrudeGeometry(createYRShape(), settings), mark),
    new THREE.Mesh(new THREE.ExtrudeGeometry(createUWaveShape(), settings), mark),
  )
  front.position.z = 0.06
  const back = front.clone()
  back.position.z = -0.06
  back.rotation.y = Math.PI
  pin.add(front, back)
  return pin
}

function createOrbit(radius, thickness, opacity, tiltX, tiltY, phase) {
  const orbit = new THREE.Group()
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(radius, thickness, 16, 100),
    new THREE.MeshBasicMaterial({ color: 0xff8a00, transparent: true, opacity }),
  )
  ring.rotation.set(tiltX, tiltY, 0)
  orbit.rotation.z = phase
  orbit.add(ring)
  return orbit
}

function createStudioEnvironment(renderer) {
  const room = new RoomEnvironment()
  const pmrem = new THREE.PMREMGenerator(renderer)
  try {
    return pmrem.fromScene(room, 0.05, 0.1, 100, { size: 128 })
  } finally {
    room.dispose()
    pmrem.dispose()
  }
}

const DRAG_SENSITIVITY = 0.012
const MAX_PITCH = 1.1
const IDLE_YAW_SPEED = 0.16
const MAX_RELEASE_SPEED = 3
const INERTIA_DECAY = -Math.log(0.94) * 60

export function mountOrbitalLogo(container) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return
  canvas.setAttribute('aria-hidden', 'true')
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.25

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
  let environment
  try {
    environment = createStudioEnvironment(renderer)
  } catch {
    renderer.dispose()
    renderer.forceContextLoss()
    return
  }
  scene.environment = environment.texture
  scene.environmentIntensity = 0.6

  const key = new THREE.DirectionalLight(0xffffff, 1.4)
  key.position.set(4, 6, 8)
  const rim = new THREE.PointLight(0xff8a00, 40, 20)
  rim.position.set(-5, 3, 4)
  const fill = new THREE.PointLight(0xfff4e8, 26, 20)
  fill.position.set(5, -4, 3)
  const pin = createPin()
  const inner = createOrbit(2.85, 0.014, 0.42, Math.PI / 2.6, 0.4, 0.3)
  const outer = createOrbit(3.2, 0.01, 0.32, -Math.PI / 3, -0.5, -0.6)
  scene.add(key, rim, fill, new THREE.AmbientLight(0xffffff, 0.55), pin, inner, outer)

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let visible = false
  let contextLost = false
  let frame = 0
  let previous = null
  let elapsed = 0
  let dragging = false
  const targetRotation = { x: -0.1, y: 0.22 }
  const velocity = { x: 0, y: 0 }
  pin.rotation.set(targetRotation.x, targetRotation.y, 0)

  function draw(delta = 0) {
    const reduced = motion.matches
    const time = reduced ? 0 : elapsed
    if (!reduced && !dragging) {
      const decay = Math.exp(-INERTIA_DECAY * delta)
      const momentum = (1 - decay) / INERTIA_DECAY
      targetRotation.x = THREE.MathUtils.clamp(targetRotation.x + velocity.x * momentum, -MAX_PITCH, MAX_PITCH)
      targetRotation.y += IDLE_YAW_SPEED * delta + velocity.y * momentum
      velocity.x *= decay
      velocity.y *= decay
    }
    pin.position.y = Math.sin(time * 1.2) * 0.1
    pin.rotation.x = reduced ? targetRotation.x : THREE.MathUtils.damp(pin.rotation.x, targetRotation.x, 12, delta)
    pin.rotation.y = reduced ? targetRotation.y : THREE.MathUtils.damp(pin.rotation.y, targetRotation.y, 12, delta)
    inner.rotation.z = 0.3 + time * Math.PI * 2 / 32
    outer.rotation.z = -0.6 - time * Math.PI * 2 / 38
    renderer.render(scene, camera)
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = container
    if (!width || !height || contextLost) return
    camera.aspect = width / height
    camera.position.z = 10.2 / Math.min(1, camera.aspect)
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setSize(width, height, false)
    if (visible && !document.hidden) draw()
  }

  function tick(now) {
    const delta = previous === null ? 0 : Math.min((now - previous) / 1000, 0.05)
    previous = now
    elapsed += delta
    draw(delta)
    frame = requestAnimationFrame(tick)
  }

  function syncRendering() {
    cancelAnimationFrame(frame)
    previous = null
    if (!visible || document.hidden || contextLost) return
    draw()
    if (!motion.matches) frame = requestAnimationFrame(tick)
  }

  function startDrag() {
    dragging = true
    velocity.x = 0
    velocity.y = 0
  }

  function rotate(pitch, yaw) {
    targetRotation.x = THREE.MathUtils.clamp(targetRotation.x + pitch, -MAX_PITCH, MAX_PITCH)
    targetRotation.y += yaw
    if (motion.matches) draw()
  }

  function moveDrag(dx, dy, seconds) {
    if (contextLost) return
    const previousPitch = targetRotation.x
    rotate(dy * DRAG_SENSITIVITY, dx * DRAG_SENSITIVITY)
    velocity.x = THREE.MathUtils.clamp((targetRotation.x - previousPitch) / seconds, -MAX_RELEASE_SPEED, MAX_RELEASE_SPEED)
    velocity.y = THREE.MathUtils.clamp(dx * DRAG_SENSITIVITY / seconds, -MAX_RELEASE_SPEED, MAX_RELEASE_SPEED)
  }

  function endDrag(withMomentum = false) {
    if (!withMomentum || motion.matches) {
      velocity.x = 0
      velocity.y = 0
    }
    dragging = false
  }

  function rotateWithKeys(event) {
    if (contextLost || dragging) return
    const step = 0.2
    switch (event.key) {
      case 'ArrowUp': rotate(-step, 0); break
      case 'ArrowDown': rotate(step, 0); break
      case 'ArrowLeft': rotate(0, -step); break
      case 'ArrowRight': rotate(0, step); break
      default: return
    }
    event.preventDefault()
  }

  function enableControls() {
    container.dataset.webgl = ''
  }

  function disableControls() {
    endDrag()
    delete container.dataset.webgl
  }

  function loseContext(event) {
    event.preventDefault()
    contextLost = true
    disableControls()
    syncRendering()
  }

  function restoreContext() {
    let restoredEnvironment
    try {
      restoredEnvironment = createStudioEnvironment(renderer)
    } catch {
      return
    }
    environment.dispose()
    environment = restoredEnvironment
    scene.environment = environment.texture
    contextLost = false
    resize()
    syncRendering()
    enableControls()
  }

  const canvasEvents = {
    webglcontextlost: loseContext,
    webglcontextrestored: restoreContext,
  }
  for (const [name, listener] of Object.entries(canvasEvents)) canvas.addEventListener(name, listener)
  document.addEventListener('visibilitychange', syncRendering)
  motion.addEventListener('change', syncRendering)

  resize()
  draw()
  container.append(canvas)
  enableControls()
  const size = new ResizeObserver(resize)
  size.observe(container)
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    syncRendering()
  })
  viewport.observe(container)

  function dispose() {
    cancelAnimationFrame(frame)
    size.disconnect()
    viewport.disconnect()
    for (const [name, listener] of Object.entries(canvasEvents)) canvas.removeEventListener(name, listener)
    document.removeEventListener('visibilitychange', syncRendering)
    motion.removeEventListener('change', syncRendering)
    disableControls()
    const resources = new Set()
    scene.traverse(object => {
      if (!object.isMesh) return
      resources.add(object.geometry)
      resources.add(object.material)
    })
    for (const resource of resources) resource.dispose()
    environment.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
  }

  return { startDrag, moveDrag, endDrag, rotateWithKeys, dispose }
}
