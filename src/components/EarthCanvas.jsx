import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Stars, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { EARTH_TEXTURES } from '../data/portfolioAssets'

const RIBBON_CONFIGS = [
  { baseLat: 0.72, radius: 1.12, start: 0.15, arc: THREE.MathUtils.degToRad(155), tube: 0.082 },
  { baseLat: 0.48, radius: 1.15, start: 1.1, arc: THREE.MathUtils.degToRad(185), tube: 0.076 },
  { baseLat: 0.24, radius: 1.18, start: 2.15, arc: THREE.MathUtils.degToRad(145), tube: 0.07 },
  { baseLat: 0, radius: 1.14, start: 3.1, arc: THREE.MathUtils.degToRad(205), tube: 0.085 },
  { baseLat: -0.24, radius: 1.17, start: 4.0, arc: THREE.MathUtils.degToRad(165), tube: 0.074 },
  { baseLat: -0.48, radius: 1.13, start: 5.0, arc: THREE.MathUtils.degToRad(195), tube: 0.068 },
  { baseLat: -0.72, radius: 1.16, start: 5.8, arc: THREE.MathUtils.degToRad(150), tube: 0.08 },
]

const RIBBON_TILT = THREE.MathUtils.degToRad(12)

const createRibbonGeometry = ({ baseLat, radius, start, arc, tube }) => {
  const points = []
  const pointCount = 128
  const cosLatitude = Math.cos(baseLat)
  const sinLatitude = Math.sin(baseLat)

  for (let index = 0; index <= pointCount; index += 1) {
    const progress = index / pointCount
    const angle = start + progress * arc

    points.push(
      new THREE.Vector3(
        Math.cos(angle) * cosLatitude * radius,
        sinLatitude * radius,
        Math.sin(angle) * cosLatitude * radius,
      ),
    )
  }

  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5)
  const tubularSegments = 220
  const radialSegments = 16
  const geometry = new THREE.TubeGeometry(curve, tubularSegments, tube, radialSegments, false)
  const positions = geometry.attributes.position
  const ringSize = radialSegments + 1

  for (let ring = 0; ring <= tubularSegments; ring += 1) {
    const progress = ring / tubularSegments
    const taper = Math.sin(Math.PI * progress)
    const center = curve.getPointAt(progress)

    for (let side = 0; side < ringSize; side += 1) {
      const vertexIndex = ring * ringSize + side
      const x = positions.getX(vertexIndex)
      const y = positions.getY(vertexIndex)
      const z = positions.getZ(vertexIndex)

      positions.setXYZ(
        vertexIndex,
        center.x + (x - center.x) * taper,
        center.y + (y - center.y) * taper,
        center.z + (z - center.z) * taper,
      )
    }
  }

  positions.needsUpdate = true
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()

  return geometry
}

const atmosphereVertexShader = `
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vec4 modelViewPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewPosition = -modelViewPosition.xyz;
    gl_Position = projectionMatrix * modelViewPosition;
  }
`

const atmosphereFragmentShader = `
  uniform vec3 uColor;
  uniform float uIntensity;
  uniform float uPower;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vec3 viewDirection = normalize(vViewPosition);
    float fresnel = pow(1.0 - max(dot(vNormal, viewDirection), 0.0), uPower);
    gl_FragColor = vec4(uColor, fresnel * uIntensity);
  }
`

function EarthScene() {
  const earthRef = useRef(null)
  const cloudsRef = useRef(null)
  const ribbonsRef = useRef(null)
  const [dayMap, bumpMap, waterMap, cloudMap] = useTexture(EARTH_TEXTURES)
  const ribbonGeometries = useMemo(() => RIBBON_CONFIGS.map(createRibbonGeometry), [])

  dayMap.colorSpace = THREE.SRGBColorSpace
  dayMap.anisotropy = 8
  bumpMap.anisotropy = 8
  waterMap.anisotropy = 8
  cloudMap.anisotropy = 8

  const atmosphereUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color('#38bdf8') },
      uIntensity: { value: 1.15 },
      uPower: { value: 3.2 },
    }),
    [],
  )

  useEffect(
    () => () => {
      ribbonGeometries.forEach((geometry) => geometry.dispose())
    },
    [ribbonGeometries],
  )

  useFrame((_, delta) => {
    if (earthRef.current) earthRef.current.rotation.y += delta * 0.05
    if (cloudsRef.current) cloudsRef.current.rotation.y += delta * 0.068
    if (ribbonsRef.current) ribbonsRef.current.rotation.y -= delta * 0.025
  })

  return (
    <group rotation={[0.34, 0, 0.16]}>
      <group ref={earthRef}>
        <mesh renderOrder={0}>
          <sphereGeometry args={[1, 96, 96]} />
          <meshPhongMaterial
            map={dayMap}
            bumpMap={bumpMap}
            bumpScale={0.018}
            specularMap={waterMap}
            specular="#7dd3fc"
            shininess={22}
          />
        </mesh>
      </group>

      <group ref={cloudsRef}>
        <mesh renderOrder={1}>
          <sphereGeometry args={[1.015, 96, 96]} />
          <meshStandardMaterial
            color="#f8fafc"
            alphaMap={cloudMap}
            transparent
            opacity={0.62}
            roughness={1}
            metalness={0}
            depthWrite={false}
          />
        </mesh>
      </group>

      <group rotation={[0, 0, RIBBON_TILT]}>
        <group ref={ribbonsRef}>
          {ribbonGeometries.map((geometry, index) => (
            <mesh key={index} geometry={geometry} renderOrder={2}>
              <meshStandardMaterial
                color="#F8FAFC"
                roughness={0.45}
                metalness={0.05}
                emissive="#cbd5e1"
                emissiveIntensity={0.12}
              />
            </mesh>
          ))}
        </group>
      </group>

      <mesh renderOrder={3}>
        <sphereGeometry args={[1.06, 96, 96]} />
        <shaderMaterial
          uniforms={atmosphereUniforms}
          vertexShader={atmosphereVertexShader}
          fragmentShader={atmosphereFragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.FrontSide}
        />
      </mesh>
    </group>
  )
}

const EarthCanvas = () => (
  <Canvas
    camera={{ position: [0, 0, 4.2], fov: 42 }}
    dpr={[1, 2]}
    gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
  >
    <ambientLight intensity={0.28} color="#94a3b8" />
    <directionalLight position={[5, 3, 5]} intensity={2.3} color="#fff5eb" />
    <pointLight position={[-5, -2, -4]} intensity={9} color="#38bdf8" />
    <pointLight position={[3.5, -3.5, -3.5]} intensity={5.5} color="#818cf8" />
    <Stars radius={90} depth={45} count={420} factor={2.4} saturation={0} fade speed={0.2} />

    <Suspense fallback={null}>
      <EarthScene />
    </Suspense>

    <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.8} />
  </Canvas>
)

export default EarthCanvas
