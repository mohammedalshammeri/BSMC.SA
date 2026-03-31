'use client'

import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import * as THREE from 'three'
import { mouseState } from '@/lib/mouseState'
import { scrollState } from '@/lib/scrollState'

// ── 1. Camera controller ───────────────────────────────────────────

function CameraController() {
  useFrame(({ camera }) => {
    const p = scrollState.heroProgress
    const targetZ  =  8 - p * 5.8
    const targetY  = -p * 0.9
    const parallaxX =  mouseState.x * 0.55
    const parallaxY = -mouseState.y * 0.35

    camera.position.z += (targetZ - camera.position.z) * 0.055
    camera.position.y += ((targetY + parallaxY) - camera.position.y) * 0.04
    camera.position.x += (parallaxX - camera.position.x) * 0.04
    camera.lookAt(0, 0, 0)
  })
  return null
}

// ── 2. BSMC cross geometry ─────────────────────────────────────────

function BSMCGeometry() {
  const groupRef = useRef<THREE.Group>(null)

  const darkMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#103D47', metalness: 0.7, roughness: 0.2, transparent: true, opacity: 0.92,
  }), [])

  const accentMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#63A59F', metalness: 0.5, roughness: 0.3, transparent: true, opacity: 0.85,
    emissive: new THREE.Color('#63A59F'), emissiveIntensity: 0.12,
  }), [])

  useFrame(({ clock }) => {
    if (!groupRef.current) return
    const t = clock.getElapsedTime()
    const p = scrollState.heroProgress

    groupRef.current.rotation.y = t * 0.07 + p * Math.PI * 1.8
    groupRef.current.rotation.x = Math.sin(t * 0.04) * 0.12 + p * 0.6
    groupRef.current.rotation.z = t * 0.025 + p * 0.35

    groupRef.current.position.x = Math.sin(t * 0.11) * 0.25 + 2.2
    groupRef.current.position.y = Math.cos(t * 0.07) * 0.18

    const s = THREE.MathUtils.lerp(groupRef.current.scale.x, 1 + p * 1.1, 0.05)
    groupRef.current.scale.setScalar(s)
  })

  return (
    <group ref={groupRef} position={[2.2, 0, 0]}>
      {/* horizontal bar */}
      <mesh material={darkMat}>
        <boxGeometry args={[3, 0.72, 0.28]} />
      </mesh>
      {/* vertical bar */}
      <mesh material={accentMat} position={[0, 0, 0.1]}>
        <boxGeometry args={[0.72, 3, 0.28]} />
      </mesh>
      {/* diagonal accent */}
      <mesh material={accentMat} position={[0, 0, 0.2]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.35, 2.3, 0.18]} />
      </mesh>
    </group>
  )
}

// ── 3. Ambient particle field ──────────────────────────────────────

function ParticleField() {
  const count = 90
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3]     = (Math.random() - 0.5) * 24
      arr[i * 3 + 1] = (Math.random() - 0.5) * 14
      arr[i * 3 + 2] = (Math.random() - 0.5) * 10 - 3
    }
    return arr
  }, [])

  const ref = useRef<THREE.Points>(null)

  useFrame(({ clock }) => {
    if (!ref.current) return
    const p = scrollState.heroProgress
    ref.current.rotation.y = clock.getElapsedTime() * (0.012 + p * 0.07)
    ref.current.rotation.x = clock.getElapsedTime() * 0.006 + p * 0.2
    ref.current.scale.setScalar(1 + p * 0.65)
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.035} color="#63A59F" transparent opacity={0.4} sizeAttenuation depthWrite={false} />
    </points>
  )
}

// ── Canvas root ────────────────────────────────────────────────────

export default function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 48 }}
      style={{ background: 'transparent' }}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance', stencil: false, depth: true }}
      dpr={1}
      frameloop="always"
    >
      <ambientLight intensity={0.35} />
      <pointLight position={[4, 5, 5]}  intensity={1.4} color="#63A59F" />
      <pointLight position={[-4, -4, -4]} intensity={0.4} color="#103D47" />
      <directionalLight position={[0, 8, 4]} intensity={0.7} />

      <CameraController />
      <BSMCGeometry />
      <ParticleField />

      {/* Bloom only — single pass, zero multisampling */}
      <EffectComposer multisampling={0}>
        <Bloom intensity={0.55} luminanceThreshold={0.55} luminanceSmoothing={0.85} mipmapBlur />
      </EffectComposer>
    </Canvas>
  )
}
