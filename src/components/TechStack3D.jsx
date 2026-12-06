import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { motion as Motion } from 'framer-motion'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, RoundedBox, Text } from '@react-three/drei'
import {
  SiArduino,
  SiCplusplus,
  SiCloudflare,
  SiEspressif,
  SiFigma,
  SiFramer,
  SiGithub,
  SiGooglecolab,
  SiLaravel,
  SiOpencv,
  SiPostgresql,
  SiPython,
  SiReact,
  SiSupabase,
  SiTailwindcss,
  SiTensorflow,
  SiThreedotjs,
  SiTypescript,
  SiVercel,
  SiVite,
} from 'react-icons/si'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const TECHS = [
  {
    name: 'React',
    Icon: SiReact,
    category: 'FRONTEND & WEB',
    color: '#0284C7',
    iconInk: '#FFFFFF',
    description: 'Building fast, modular, and interactive user interfaces.',
  },
  {
    name: 'TypeScript',
    Icon: SiTypescript,
    category: 'FRONTEND & WEB',
    color: '#3178C6',
    iconInk: '#FFFFFF',
    description: 'Adding clear contracts and safer refactors across the frontend.',
  },
  {
    name: 'Tailwind CSS',
    Icon: SiTailwindcss,
    category: 'FRONTEND & WEB',
    color: '#0891B2',
    iconInk: '#FFFFFF',
    description: 'Turning design decisions into consistent, responsive interfaces.',
  },
  {
    name: 'Next.js / Vite',
    Icon: SiVite,
    category: 'FRONTEND & WEB',
    color: '#646CFF',
    iconInk: '#FFFFFF',
    description: 'Shipping production apps with fast routing and smooth dev loop.',
  },
  {
    name: 'Framer Motion',
    Icon: SiFramer,
    category: 'FRONTEND & WEB',
    color: '#0055FF',
    iconInk: '#FFFFFF',
    description: 'Giving interfaces weight, rhythm, and intentional motion.',
  },
  {
    name: 'Three.js',
    Icon: SiThreedotjs,
    category: 'FRONTEND & WEB',
    color: '#111827',
    iconInk: '#FFFFFF',
    description: 'Bringing real-time 3D scenes into the browser with WebGL.',
  },
  {
    name: 'Laravel',
    Icon: SiLaravel,
    category: 'BACKEND & CLOUD',
    color: '#DC2626',
    iconInk: '#FFFFFF',
    description: 'Structuring reliable server-side applications and APIs.',
  },
  {
    name: 'Supabase',
    Icon: SiSupabase,
    category: 'BACKEND & CLOUD',
    color: '#059669',
    iconInk: '#FFFFFF',
    description: 'Handling auth, database, and storage with a Postgres backend.',
  },
  {
    name: 'PostgreSQL',
    Icon: SiPostgresql,
    category: 'BACKEND & CLOUD',
    color: '#336791',
    iconInk: '#FFFFFF',
    description: 'Modeling data and querying it with a dependable relational engine.',
  },
  {
    name: 'Vercel',
    Icon: SiVercel,
    category: 'BACKEND & CLOUD',
    color: '#111827',
    iconInk: '#FFFFFF',
    description: 'Deploying frontend apps with preview builds and global delivery.',
  },
  {
    name: 'Cloudflare',
    Icon: SiCloudflare,
    category: 'BACKEND & CLOUD',
    color: '#EA580C',
    iconInk: '#FFFFFF',
    description: 'Keeping apps fast and resilient with edge networking.',
  },
  {
    name: 'Git / GitHub',
    Icon: SiGithub,
    category: 'BACKEND & CLOUD',
    color: '#181717',
    iconInk: '#FFFFFF',
    description: 'Tracking changes, reviewing work, and collaborating cleanly.',
  },
  {
    name: 'Python',
    Icon: SiPython,
    category: 'AI & COMPUTER VISION',
    color: '#FACC15',
    iconInk: '#090C11',
    description: 'Prototyping intelligent systems and data workflows with clarity.',
  },
  {
    name: 'TensorFlow',
    Icon: SiTensorflow,
    category: 'AI & COMPUTER VISION',
    color: '#EA580C',
    iconInk: '#FFFFFF',
    description: 'Training and deploying machine learning models at scale.',
  },
  {
    name: 'OpenCV',
    Icon: SiOpencv,
    category: 'AI & COMPUTER VISION',
    color: '#15803D',
    iconInk: '#FFFFFF',
    description: 'Turning images and video frames into visual understanding.',
  },
  {
    name: 'Google Colab',
    Icon: SiGooglecolab,
    category: 'AI & COMPUTER VISION',
    color: '#F9AB00',
    iconInk: '#090C11',
    description: 'Running experiments in a shared, GPU-ready notebook environment.',
  },
  {
    name: 'ESP32',
    Icon: SiEspressif,
    category: 'EMBEDDED & IOT',
    color: '#DC2626',
    iconInk: '#FFFFFF',
    description: 'Connecting sensors and devices to real-time embedded workflows.',
  },
  {
    name: 'Arduino',
    Icon: SiArduino,
    category: 'EMBEDDED & IOT',
    color: '#0E7490',
    iconInk: '#FFFFFF',
    description: 'Prototyping hardware ideas with approachable electronics tooling.',
  },
  {
    name: 'C++',
    Icon: SiCplusplus,
    category: 'EMBEDDED & IOT',
    color: '#1D4ED8',
    iconInk: '#FFFFFF',
    description: 'Writing efficient firmware where timing and resources matter.',
  },
  {
    name: 'Figma',
    Icon: SiFigma,
    category: 'EMBEDDED & IOT',
    color: '#EA580C',
    iconInk: '#FFFFFF',
    description: 'Translating ideas into precise layouts before any code is written.',
  },
]

const KEYBOARD_KEYS = '1234567890qwertyuiop'
const KEY_SPACING = 1.02
const REST_Y = 0.16
const PRESSED_Y = 0.02
const PRESS_MS = 170
const FALL_HEIGHT = 4.2
const FALL_SECONDS = 0.42
const BOUNCE_SECONDS = 0.34
const FALL_STAGGER_MS = 45
const REDUCED_MOTION =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches
const KEYCAP_BOTTOM = 0.88
const KEYCAP_TOP = 0.68
const KEYCAP_HEIGHT = 0.43
const KEYCAP_BEVEL = 0.06
const KEYCAP_BOTTOM_Y = -0.15
const KEYCAP_Y = KEYCAP_BOTTOM_Y + KEYCAP_HEIGHT / 2
const KEYCAP_TOP_Y = KEYCAP_BOTTOM_Y + KEYCAP_HEIGHT + 0.01
const DISPLAY_FONT =
  'https://cdn.jsdelivr.net/fontsource/fonts/plus-jakarta-sans@latest/latin-800-normal.woff'

function createKeycapGeometry() {
  const geometry = new RoundedBoxGeometry(
    KEYCAP_BOTTOM,
    KEYCAP_HEIGHT,
    KEYCAP_BOTTOM,
    5,
    KEYCAP_BEVEL,
  )
  const positions = geometry.attributes.position
  const halfHeight = KEYCAP_HEIGHT / 2
  const topScale = KEYCAP_TOP / KEYCAP_BOTTOM

  for (let index = 0; index < positions.count; index += 1) {
    const y = positions.getY(index)
    const progress = THREE.MathUtils.clamp((y + halfHeight) / KEYCAP_HEIGHT, 0, 1)
    const scale = THREE.MathUtils.lerp(1, topScale, progress)

    positions.setX(index, positions.getX(index) * scale)
    positions.setZ(index, positions.getZ(index) * scale)
  }

  positions.needsUpdate = true
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}

const KEYCAP_GEOMETRY = createKeycapGeometry()

let audioContext

function playKeycapSound() {
  if (typeof window === 'undefined') return

  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return

  if (!audioContext) audioContext = new AudioContextClass()
  if (audioContext.state === 'suspended') audioContext.resume()

  const now = audioContext.currentTime
  const duration = 0.055
  const pitch = 0.92 + Math.random() * 0.16
  const sampleRate = audioContext.sampleRate
  const buffer = audioContext.createBuffer(1, Math.floor(sampleRate * duration), sampleRate)
  const data = buffer.getChannelData(0)

  for (let i = 0; i < data.length; i += 1) {
    const t = i / sampleRate
    const noise = (Math.random() * 2 - 1) * Math.exp(-t * 95)
    const tick = Math.sin(2 * Math.PI * 2800 * pitch * t) * Math.exp(-t * 170)
    const thock = Math.sin(2 * Math.PI * 145 * pitch * t) * Math.exp(-t * 55)
    data[i] = noise * 0.45 + tick * 0.18 + thock * 0.5
  }

  const source = audioContext.createBufferSource()
  source.buffer = buffer

  const clickFilter = audioContext.createBiquadFilter()
  clickFilter.type = 'highpass'
  clickFilter.frequency.value = 1200 * pitch

  const clickGain = audioContext.createGain()
  clickGain.gain.setValueAtTime(0.22, now)
  clickGain.gain.exponentialRampToValueAtTime(0.001, now + duration)

  const thockFilter = audioContext.createBiquadFilter()
  thockFilter.type = 'lowpass'
  thockFilter.frequency.value = 420 * pitch

  const thockGain = audioContext.createGain()
  thockGain.gain.setValueAtTime(0.18, now)
  thockGain.gain.exponentialRampToValueAtTime(0.001, now + duration)

  source.connect(clickFilter).connect(clickGain).connect(audioContext.destination)
  source.connect(thockFilter).connect(thockGain).connect(audioContext.destination)
  source.start(now)
  source.stop(now + duration)
}

function createIconTexture(Icon, color) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8

  const image = new Image()
  image.decoding = 'async'
  image.onload = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.imageSmoothingEnabled = true
    const size = 176
    ctx.drawImage(image, (canvas.width - size) / 2, (canvas.height - size) / 2, size, size)
    texture.needsUpdate = true
  }

  const svg = renderToStaticMarkup(<Icon color={color} size={256} />)
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  return texture
}

function Keycap({
  tech,
  index,
  selected,
  hovered,
  pressToken,
  revealStartedAt,
  onHover,
  onLeave,
  onSelect,
}) {
  const groupRef = useRef()
  const materialRef = useRef()
  const pressUntilRef = useRef(0)
  const revealAtRef = useRef(0)
  const texture = useMemo(
    () => createIconTexture(tech.Icon, tech.iconInk),
    [tech.Icon, tech.iconInk],
  )
  const x = ((index % 5) - 2) * KEY_SPACING
  const z = (Math.floor(index / 5) - 1.5) * KEY_SPACING

  useEffect(() => () => texture.dispose(), [texture])

  useEffect(() => {
    if (pressToken) pressUntilRef.current = Date.now() + PRESS_MS
  }, [pressToken])

  useEffect(() => {
    revealAtRef.current = revealStartedAt
      ? revealStartedAt + index * FALL_STAGGER_MS
      : 0
  }, [index, revealStartedAt])

  useFrame((_, delta) => {
    if (!groupRef.current) return

    const now = Date.now()
    const pressing = now < pressUntilRef.current
    const baseY = pressing ? PRESSED_Y : selected ? REST_Y - 0.03 : REST_Y

    if (REDUCED_MOTION) {
      groupRef.current.visible = true
      groupRef.current.scale.setScalar(1)
      groupRef.current.position.y = baseY
      groupRef.current.rotation.set(0, 0, 0)
    } else if (!revealAtRef.current || now < revealAtRef.current) {
      groupRef.current.visible = false
      groupRef.current.position.y = REST_Y + FALL_HEIGHT
    } else {
      groupRef.current.visible = true

      const elapsed = (now - revealAtRef.current) / 1000
      const fall = THREE.MathUtils.clamp(elapsed / FALL_SECONDS, 0, 1)
      const fallOffset = FALL_HEIGHT * (1 - fall * fall)
      const bounceElapsed = elapsed - FALL_SECONDS
      const bounceProgress = THREE.MathUtils.clamp(bounceElapsed / BOUNCE_SECONDS, 0, 1)
      const bounce =
        bounceElapsed > 0
          ? Math.abs(Math.sin(bounceProgress * Math.PI * 2)) * 0.09 * (1 - bounceProgress)
          : 0
      const landed = fall >= 1 && bounceProgress >= 1
      const tilt = Math.sin((index + 1) * 12.9898) * 0.14

      groupRef.current.scale.setScalar(1)
      groupRef.current.rotation.x = landed ? 0 : (1 - fall) * tilt
      groupRef.current.rotation.z = landed ? 0 : (1 - fall) * tilt * 0.6

      if (landed) {
        groupRef.current.position.y = THREE.MathUtils.damp(
          groupRef.current.position.y,
          baseY,
          13,
          delta,
        )
      } else {
        groupRef.current.position.y = REST_Y + fallOffset + bounce
      }
    }

    if (materialRef.current) {
      const glow = pressing ? 0.85 : hovered ? 0.32 : selected ? 0.22 : 0.06
      materialRef.current.emissiveIntensity = THREE.MathUtils.damp(
        materialRef.current.emissiveIntensity,
        glow,
        12,
        delta,
      )
    }
  })

  return (
    <group
      ref={groupRef}
      position={[x, REST_Y + FALL_HEIGHT, z]}
      visible={false}
      onPointerOver={(event) => {
        event.stopPropagation()
        document.body.style.cursor = 'pointer'
        onHover(index)
      }}
      onPointerOut={(event) => {
        event.stopPropagation()
        document.body.style.cursor = ''
        onLeave()
      }}
      onClick={(event) => {
        event.stopPropagation()
        onSelect(index)
      }}
    >
      <mesh geometry={KEYCAP_GEOMETRY} position={[0, KEYCAP_Y, 0]}>
        <meshStandardMaterial
          ref={materialRef}
          color={tech.color}
          emissive={tech.color}
          emissiveIntensity={0.06}
          roughness={0.35}
          metalness={0.05}
        />
      </mesh>

      <mesh position={[0, KEYCAP_TOP_Y, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={5}>
        <planeGeometry args={[0.64, 0.64]} />
        <meshBasicMaterial
          map={texture}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {(hovered || selected) && (
        <pointLight
          color={tech.color}
          intensity={hovered ? 0.8 : 0.45}
          distance={2.1}
          position={[0, 0.7, 0]}
        />
      )}
    </group>
  )
}

function SceneText({ active }) {
  return (
    <group position={[-2.5, 0.45, -2.65]} rotation={[-Math.PI / 2, 0, 0]}>
      <Text
        position={[0, 1.05, 0]}
        font={DISPLAY_FONT}
        fontSize={0.15}
        fontWeight={800}
        letterSpacing={-0.03}
        color={active.color}
        anchorX="left"
        anchorY="top"
      >
        {active.category}
      </Text>
      <Text
        position={[0, 0.8, 0]}
        font={DISPLAY_FONT}
        fontSize={0.48}
        fontWeight={800}
        letterSpacing={-0.03}
        color="#f8fafc"
        strokeWidth={0.015}
        strokeColor="#f8fafc"
        anchorX="left"
        anchorY="top"
      >
        {active.name}
      </Text>
      <Text
        position={[0, 0.2, 0]}
        font={DISPLAY_FONT}
        fontSize={0.19}
        fontWeight={800}
        letterSpacing={-0.03}
        maxWidth={5.2}
        lineHeight={1.35}
        color="#94a3b8"
        anchorX="left"
        anchorY="top"
      >
        {active.description}
      </Text>
    </group>
  )
}

function TechBoard({
  selectedIndex,
  hoveredIndex,
  pressSignal,
  revealStartedAt,
  onHover,
  onLeave,
  onSelect,
}) {
  return (
    <group>
      <RoundedBox args={[5.6, 0.34, 4.6]} radius={0.22} smoothness={6} position={[0, -0.26, 0]}>
        <meshStandardMaterial color="#0F172A" roughness={0.78} metalness={0.06} />
      </RoundedBox>
      <RoundedBox args={[5.3, 0.08, 4.3]} radius={0.12} smoothness={6} position={[0, -0.05, 0]}>
        <meshStandardMaterial color="#1E293B" roughness={0.82} metalness={0.05} />
      </RoundedBox>

      {TECHS.map((tech, index) => (
        <Keycap
          key={tech.name}
          tech={tech}
          index={index}
          selected={selectedIndex === index}
          hovered={hoveredIndex === index}
          pressToken={pressSignal.index === index ? pressSignal.token : 0}
          revealStartedAt={revealStartedAt}
          onHover={onHover}
          onLeave={onLeave}
          onSelect={onSelect}
        />
      ))}
    </group>
  )
}

const TechStack3D = () => {
  const [hovered, setHovered] = useState(null)
  const [selected, setSelected] = useState(0)
  const [pressSignal, setPressSignal] = useState({ index: -1, token: 0 })
  const [revealStartedAt, setRevealStartedAt] = useState(0)
  const active = TECHS[selected]

  const pressKey = useCallback((index) => {
    setSelected(index)
    setPressSignal((current) => ({ index, token: current.token + 1 }))
    playKeycapSound()
  }, [])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.repeat || ['INPUT', 'TEXTAREA'].includes(event.target.tagName)) return

      const index = KEYBOARD_KEYS.indexOf(event.key.toLowerCase())
      if (index !== -1) pressKey(index)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.cursor = ''
    }
  }, [pressKey])

  return (
    <Motion.div
      className="tech-content"
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      viewport={{ once: false, amount: 0.15 }}
      onViewportEnter={() => setRevealStartedAt((current) => current || Date.now())}
    >
      <div className="tech-heading">
        <h2 className="section-title">
          Tech <span className="text-gradient-accent">Stack</span>
        </h2>
        <p className="tech-hint">(hint: press a key)</p>
      </div>

      <div className="tech-canvas">
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 6.8, 7.6], fov: 36 }}
          gl={{ antialias: true, alpha: true }}
          style={{ touchAction: 'pan-y' }}
          onCreated={({ camera }) => camera.lookAt(0, -0.1, 0)}
        >
          <ambientLight intensity={0.75} color="#cbd5e1" />
          <directionalLight position={[5, 8, 5]} intensity={1.45} color="#f8fafc" />
          <pointLight position={[-4.5, 3.2, 2.5]} color="#38bdf8" intensity={8} distance={14} />
          <pointLight position={[4.5, 2.5, -3.5]} color="#818cf8" intensity={7} distance={14} />
          <pointLight position={[0, 2.2, 4.5]} color="#f59e0b" intensity={2.2} distance={12} />
          <Environment preset="city" />

          <group position={[0.15, 0.1, 0]} rotation={[0.12, 0.58, -0.06]}>
            <SceneText key={active.name} active={active} />
            <TechBoard
              selectedIndex={selected}
              hoveredIndex={hovered}
              pressSignal={pressSignal}
              revealStartedAt={revealStartedAt}
              onHover={setHovered}
              onLeave={() => setHovered(null)}
              onSelect={pressKey}
            />
          </group>

          <ContactShadows
            position={[0.15, -0.28, 0]}
            opacity={0.35}
            scale={9}
            blur={2.4}
            far={2.5}
            color="#000000"
          />
        </Canvas>
      </div>
    </Motion.div>
  )
}

export default TechStack3D