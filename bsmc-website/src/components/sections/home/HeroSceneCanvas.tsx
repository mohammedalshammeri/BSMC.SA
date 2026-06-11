'use client'

import { Suspense, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float, MeshTransmissionMaterial, Environment, Stars } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import { heroSceneState } from './heroSceneState'

function GoldNucleus() {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (!meshRef.current) return
    meshRef.current.rotation.x = state.clock.elapsedTime * 0.08
    meshRef.current.rotation.y = state.clock.elapsedTime * 0.12
  })

  return (
    <Float speed={1.2} rotationIntensity={0.3} floatIntensity={0.6}>
      <mesh ref={meshRef} castShadow position={[0, 0, 0]} scale={0.9}>
        <octahedronGeometry args={[1.5, 3]} />
        <MeshTransmissionMaterial
          backside
          samples={6}
          thickness={2}
          chromaticAberration={1.5}
          anisotropy={0.8}
          distortion={0.4}
          distortionScale={0.3}
          temporalDistortion={0.15}
          iridescence={1}
          iridescenceIOR={1.2}
          clearcoat={1}
          attenuationDistance={1.5}
          attenuationColor="#C9A95C"
          color="#1a1208"
        />
      </mesh>
    </Float>
  )
}

const PILLAR_DATA = [
  { angle: 0, color: '#6AA7A3', label: 'Tech' },
  { angle: (2 * Math.PI) / 3, color: '#D1E1E3', label: 'Mkt' },
  { angle: (4 * Math.PI) / 3, color: '#C9A95C', label: 'Events' },
]

function OrbitingPillars() {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (!groupRef.current) return
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.18
  })

  return (
    <group ref={groupRef}>
      {PILLAR_DATA.map((p) => {
        const r = 3.2
        const x = Math.cos(p.angle) * r
        const z = Math.sin(p.angle) * r

        return (
          <group key={p.label} position={[x, 0, z]}>
            <pointLight intensity={5} distance={5} color={p.color} />
            <mesh>
              <sphereGeometry args={[0.22, 24, 24]} />
              <meshBasicMaterial color={p.color} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

function CameraRig() {
  const { camera, pointer } = useThree()

  useFrame(() => {
    camera.position.x += (pointer.x * 1.2 - camera.position.x) * 0.04
    camera.position.y += (pointer.y * 0.8 - camera.position.y) * 0.04

    const targetZ = 9 + heroSceneState.progress * 7
    const targetY = 1 - heroSceneState.progress * 3
    camera.position.z += (targetZ - camera.position.z) * 0.06
    camera.position.y += (targetY - camera.position.y) * 0.04
    camera.lookAt(0, 0, 0)
  })

  return null
}

function SceneLights() {
  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 10, 5]} intensity={0.8} color="#ffffff" />
      <pointLight position={[0, 0, 0]} intensity={2} color="#C9A95C" distance={8} />
    </>
  )
}

function Scene3D() {
  return (
    <>
      <Stars radius={80} depth={50} count={900} factor={3} saturation={0} fade speed={0.45} />
      <SceneLights />
      <CameraRig />
      <GoldNucleus />
      <OrbitingPillars />
      <Environment preset="night" />
      <EffectComposer multisampling={0}>
        <Bloom luminanceThreshold={0.16} mipmapBlur intensity={1.2} />
        <Vignette eskil={false} offset={0.25} darkness={0.5} />
      </EffectComposer>
    </>
  )
}

export default function HeroSceneCanvas() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 1, 9], fov: 48 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%' }}
    >
      <Suspense fallback={null}>
        <Scene3D />
      </Suspense>
    </Canvas>
  )
}
