import { useGLTF, useTexture } from '@react-three/drei'

export const EARTH_TEXTURES = [
  'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg',
  'https://unpkg.com/three-globe/example/img/earth-topology.png',
  'https://unpkg.com/three-globe/example/img/earth-water.png',
  'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r160/examples/textures/planets/earth_clouds_1024.png',
]

export const preloadPortfolioAssets = () => {
  useGLTF.preload('/model/Robot.glb')
  useTexture.preload(EARTH_TEXTURES)
}
