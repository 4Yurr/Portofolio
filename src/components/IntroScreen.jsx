import { useEffect, useMemo, useRef } from 'react'
import { motion as Motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Grid, Points } from '@react-three/drei'
import * as THREE from 'three'
import { Model3D } from './Model3D'

const ORBIT_TEXT = 'PORTOFOLIO • YURR • CREATIVE DEVELOPER • WELCOME • '
const ORBIT_RADIUS = 2.09
const ORBIT_TILT = THREE.MathUtils.degToRad(17)
const FLOOR_Y = -1.17
const CAMERA_START = new THREE.Vector3(0, 0.9, 4.0)
const CAMERA_IDLE = new THREE.Vector3(0, 0.9, 6.0)
const CAMERA_LOOK_AT = new THREE.Vector3(0, -0.1, 0)

const screenVariants = {
  hidden: { opacity: 0 },
  ready: {
    opacity: 1,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
}

const textVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 26 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
}

function createOrbitTexture() {
  const size = 2048
  const center = size / 2
  const radius = size * 0.41
  const text = ORBIT_TEXT.repeat(2)
  const step = (Math.PI * 2) / text.length
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  ctx.clearRect(0, 0, size, size)
  ctx.font = '700 72px "Courier New", monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#dbeafe'

  for (let i = 0; i < text.length; i += 1) {
    const angle = -Math.PI / 2 + i * step
    ctx.save()
    ctx.translate(center + Math.cos(angle) * radius, center + Math.sin(angle) * radius)
    ctx.rotate(angle + Math.PI / 2)
    ctx.fillText(text[i], 0, 0)
    ctx.restore()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function TextOrbit() {
  const orbitRef = useRef()
  const texture = useMemo(createOrbitTexture, [])

  useEffect(() => () => texture.dispose(), [texture])

  useFrame((_, delta) => {
    if (orbitRef.current) orbitRef.current.rotation.y += delta * 0.3
  })

  return (
    <group ref={orbitRef} rotation={[ORBIT_TILT, 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.92, 2.55, 192]} />
        <meshBasicMaterial
          map={texture}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <torusGeometry args={[ORBIT_RADIUS, 0.005, 6, 192]} />
        <meshBasicMaterial color="#7dd3fc" transparent opacity={0.22} depthWrite={false} />
      </mesh>
    </group>
  )
}

function Dust() {
  const dustRef = useRef()
  const positions = useMemo(() => {
    const count = 320
    const data = new Float32Array(count * 3)

    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2
      const radius = 3.2 + Math.random() * 3.8
      data[i * 3] = Math.cos(angle) * radius
      data[i * 3 + 1] = (Math.random() - 0.5) * 5.5
      data[i * 3 + 2] = Math.sin(angle) * radius - 1.2
    }

    return data
  }, [])

  useFrame((state, delta) => {
    if (!dustRef.current) return
    dustRef.current.rotation.y += delta * 0.012
    dustRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.06
  })

  return (
    <Points ref={dustRef} positions={positions} stride={3} frustumCulled={false}>
      <pointsMaterial
        color="#b9dcff"
        size={0.028}
        transparent
        opacity={0.65}
        depthWrite={false}
        sizeAttenuation
      />
    </Points>
  )
}

function CameraRig() {
  const { camera } = useThree()

  useFrame((_, delta) => {
    camera.position.lerp(CAMERA_IDLE, 1 - Math.exp(-delta * 1.7))
    camera.lookAt(CAMERA_LOOK_AT)
    camera.rotation.z = THREE.MathUtils.lerp(
      camera.rotation.z,
      0,
      1 - Math.exp(-delta * 2.5),
    )
  })

  return null
}

function IntroScene({ pointerRef }) {
  return (
    <>
      <CameraRig />
      <fog attach="fog" args={['#070B14', 6, 13]} />
      <ambientLight intensity={0.55} color="#e2e8f0" />
      <directionalLight position={[3, 5, 5]} intensity={1.55} color="#fff5eb" />
      <pointLight position={[-3.2, 1.4, 2.2]} color="#38bdf8" intensity={11} distance={9} />
      <pointLight position={[3, 0.8, -2.4]} color="#818cf8" intensity={8.5} distance={9} />
      <pointLight position={[0, -0.4, -2.8]} color="#fb7185" intensity={4.5} distance={7} />
      <Dust />
      <Grid
        position={[0, FLOOR_Y, 0]}
        args={[12, 12]}
        cellSize={0.3}
        cellThickness={0.45}
        cellColor="#172554"
        sectionSize={1.2}
        sectionThickness={0.7}
        sectionColor="#38bdf8"
        fadeDistance={9}
        fadeStrength={1.4}
        side={THREE.DoubleSide}
      />
      <ContactShadows
        position={[0, FLOOR_Y + 0.01, 0]}
        opacity={0.4}
        scale={5}
        blur={2.4}
        far={2.2}
        color="#030712"
      />
      <TextOrbit />
      <Model3D pointerRef={pointerRef} />
    </>
  )
}

function IntroScreen() {
  const pointerRef = useRef({ x: 0, y: 0 })
  const homeRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: homeRef,
    offset: ['start start', 'end start'],
  })
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30 })
  const textY = useTransform(smoothProgress, [0, 1], [0, -60])
  const textOpacity = useTransform(smoothProgress, [0, 1], [1, 0.2])
  const robotY = useTransform(smoothProgress, [0, 1], [0, 80])
  const robotScale = useTransform(smoothProgress, [0, 1], [1, 0.96])
  const robotRotation = useTransform(smoothProgress, [0, 1], [0, -3])

  useEffect(() => {
    const handlePointerMove = (event) => {
      pointerRef.current.x = THREE.MathUtils.clamp(
        (event.clientX / window.innerWidth) * 2 - 1,
        -1,
        1,
      )
      pointerRef.current.y = THREE.MathUtils.clamp(
        -(event.clientY / window.innerHeight) * 2 + 1,
        -1,
        1,
      )
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('mousemove', handlePointerMove)
    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('mousemove', handlePointerMove)
    }
  }, [])

  return (
    <Motion.section
      ref={homeRef}
      id="home"
      className="intro-root max-w-7xl mx-auto px-8 lg:px-12"
      aria-label="Home - portofolio Yurr"
      variants={screenVariants}
      initial="hidden"
      animate="ready"
    >
      <div className="intro-glow intro-glow-teal" />
      <div className="intro-glow intro-glow-gold" />
      <div className="intro-vignette" />

      <Motion.div className="intro-grid" variants={textVariants} initial="hidden" animate="visible">
        <Motion.div className="intro-left" style={{ y: textY, opacity: textOpacity }}>
          <Motion.div className="intro-status" variants={itemVariants}>
            YURR.MY.ID // ONLINE SYSTEM
          </Motion.div>
          <Motion.div className="intro-kicker" variants={itemVariants}>
            FULL STACK
          </Motion.div>
          <Motion.h1 className="intro-title" variants={itemVariants}>
            DEVELOPER
          </Motion.h1>
          <Motion.p className="intro-serif intro-serif-small" variants={itemVariants}>
            Designing &amp; crafting
          </Motion.p>
          <Motion.p className="intro-serif intro-serif-big" variants={itemVariants}>
            Interfaces
          </Motion.p>
        </Motion.div>

        <Motion.div
          className="intro-right"
          style={{ y: robotY, scale: robotScale, rotate: robotRotation }}
        >
          <Canvas
            camera={{ position: CAMERA_START.toArray(), fov: 42 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            dpr={[1, 1.75]}
            style={{ position: 'absolute', inset: 0 }}
          >
            <IntroScene pointerRef={pointerRef} />
          </Canvas>
        </Motion.div>
      </Motion.div>
    </Motion.section>
  )
}

export default IntroScreen
