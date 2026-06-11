'use client'

/**
 * ClothMesh — GPU cloth / fluid simulation rendered on a PlaneGeometry.
 *
 * How it works:
 *  - A high-resolution PlaneGeometry (128 × 80 segments) fills the canvas background.
 *  - A custom vertex shader displaces each vertex in Z using:
 *      1. Ambient sinusoidal waves driven by `uTime`
 *      2. Mouse-proximity ripple driven by `uMouse` (NDC coords from mouseState)
 *      3. Scroll amplitude multiplier from `uScroll` (scrollState.heroProgress)
 *  - A custom fragment shader colours the cloth by interpolating between the two
 *    brand tones based on vertex elevation, with soft edge fade for blending.
 */

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mouseState } from '@/lib/mouseState'
import { scrollState } from '@/lib/scrollState'

// ── GLSL shaders ───────────────────────────────────────────────────

const vertexShader = /* glsl */`
  uniform float uTime;
  uniform vec2  uMouse;   // NDC -1..1
  uniform float uScroll;  // 0..1

  varying vec2  vUv;
  varying float vElevation;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Ambient multi-layered waves
    float w1 = sin(pos.x * 1.4 + uTime * 0.38) * 0.13;
    float w2 = cos(pos.y * 1.1 + uTime * 0.27) * 0.11;
    float w3 = sin((pos.x + pos.y) * 0.9 + uTime * 0.52) * 0.08;

    // Mouse ripple — centred on cursor world position, decays with distance
    // Scale NDC mouse into the mesh coordinate space (~16 × 10 units)
    vec2 mouseWorld = uMouse * vec2(8.0, 4.5);
    float dist      = length(pos.xy - mouseWorld);
    float ripple    = sin(dist * 4.5 - uTime * 5.0)
                    * exp(-dist * 0.55)
                    * 0.4;

    // Scroll amplifies the cloth drama (1× rest, up to 2.5× at full scroll)
    float amp = 1.0 + uScroll * 1.5;

    float elevation = (w1 + w2 + w3 + ripple) * amp;
    pos.z += elevation;
    vElevation = elevation;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const fragmentShader = /* glsl */`
  uniform vec3  uColorA;  // deep teal  #103D47
  uniform vec3  uColorB;  // light teal var(--bsmc-gold)
  uniform float uScroll;

  varying vec2  vUv;
  varying float vElevation;

  void main() {
    // Map elevation → mix amount
    float t = clamp((vElevation + 0.5) * 0.7, 0.0, 1.0);
    vec3 col = mix(uColorA, uColorB, t);

    // Soft edge fade so the mesh dissolves into the background
    float fx = 1.0 - smoothstep(0.30, 0.50, abs(vUv.x - 0.5));
    float fy = 1.0 - smoothstep(0.30, 0.50, abs(vUv.y - 0.5));
    float edge = clamp(fx * fy, 0.0, 1.0);

    // Base alpha: subtle at rest, more vivid as scroll progresses
    float alpha = (0.35 + uScroll * 0.35) * edge;

    gl_FragColor = vec4(col, alpha);
  }
`

// ── Component ─────────────────────────────────────────────────────

export default function ClothMesh() {
  const meshRef = useRef<THREE.Mesh>(null)

  // Shader uniforms — useMemo keeps the object stable across renders
  const uniforms = useMemo(() => ({
    uTime:   { value: 0 },
    uMouse:  { value: new THREE.Vector2(0, 0) },
    uScroll: { value: 0 },
    uColorA: { value: new THREE.Color('#103D47') },
    uColorB: { value: new THREE.Color('var(--bsmc-gold)') },
  }), [])

  useFrame(({ clock }) => {
    uniforms.uTime.value   = clock.getElapsedTime()
    uniforms.uMouse.value.set(mouseState.x, mouseState.y)
    uniforms.uScroll.value = scrollState.heroProgress
  })

  return (
    <mesh ref={meshRef} rotation={[-0.1, 0, 0]} position={[0, 0, -2]}>
      {/* Reduced segments for performance — still smooth at viewing distance */}
      <planeGeometry args={[18, 10, 48, 28]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  )
}
