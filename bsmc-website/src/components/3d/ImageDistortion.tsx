'use client'

/**
 * ImageDistortion — WebGL displacement hover effect on project images.
 *
 * On hover the image distorts toward the cursor using a fragment shader
 * that samples a noise displacement map.  It mirrors the technique used
 * by Lusion on their work grid hover states.
 *
 * Architecture
 * ─────────────
 * A tiny <Canvas> (Three.js) is layered as position:absolute over the
 * Next.js <Image>.  The canvas renders a PlaneGeometry that fills the
 * image area, texturing it with the same image URL.  A custom fragment
 * shader applies UV distortion based on:
 *   • uDisplace   — numeric 0→1 (fade in on hover, out on leave)
 *   • uMouse      — normalised cursor position inside the image rect
 *   • uTime       — for organic animated waviness
 */

import { useRef, useMemo, useEffect, useCallback } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useTexture } from '@react-three/drei'

// ── GLSL ─────────────────────────────────────────────────────────

const vertexShader = /* glsl */`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */`
  uniform sampler2D uTexture;
  uniform float     uDisplace;
  uniform vec2      uMouse;     // 0..1 inside the quad
  uniform float     uTime;

  varying vec2 vUv;

  // Fast 2D hash noise
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i),             hash(i + vec2(1,0)), f.x),
      mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x),
      f.y
    );
  }

  void main() {
    // Distance from cursor — greatest distortion near cursor
    vec2  diff   = vUv - uMouse;
    float dist   = length(diff);
    float spread = 0.35;                    // influence radius
    float strength = uDisplace * smoothstep(spread, 0.0, dist) * 0.06;

    // Organic noise wobble
    float n = noise(vUv * 6.0 + uTime * 0.5) * 2.0 - 1.0;
    vec2  offset = normalize(diff + 0.001) * n * strength;

    // Sample the image with displaced UV
    vec4 col = texture2D(uTexture, vUv + offset);

    // Subtle brightness boost near cursor
    float glow = smoothstep(spread, 0.0, dist) * uDisplace * 0.12;
    col.rgb += glow * col.rgb;

    gl_FragColor = col;
  }
`

// ── Inner quad mesh ───────────────────────────────────────────────

interface QuadProps {
  imageUrl: string
  displaceRef: React.MutableRefObject<number>
  mouseRef:    React.MutableRefObject<THREE.Vector2>
}

function DisplaceQuad({ imageUrl, displaceRef, mouseRef }: QuadProps) {
  const { size } = useThree()
  const texture   = useTexture(imageUrl)
  const meshRef   = useRef<THREE.Mesh>(null)

  const uniforms = useMemo(() => ({
    uTexture:  { value: texture },
    uDisplace: { value: 0 },
    uMouse:    { value: new THREE.Vector2(0.5, 0.5) },
    uTime:     { value: 0 },
  }), [texture])

  // Show canvas as a rectangle matching the viewport of the Canvas element
  const w = size.width  / 100
  const h = size.height / 100

  useFrame(({ clock }) => {
    uniforms.uTime.value     = clock.getElapsedTime()
    // Lerp displacement in/out smoothly
    uniforms.uDisplace.value = THREE.MathUtils.lerp(uniforms.uDisplace.value, displaceRef.current, 0.08)
    uniforms.uMouse.value.lerp(mouseRef.current, 0.1)
  })

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[w, h, 1, 1]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  )
}

// ── Public component ──────────────────────────────────────────────

interface ImageDistortionProps {
  src: string
  alt: string
  className?: string
}

export default function ImageDistortion({ src, alt, className }: ImageDistortionProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const displaceRef  = useRef(0)
  const mouseRef     = useRef(new THREE.Vector2(0.5, 0.5))

  const onEnter = useCallback(() => { displaceRef.current = 1 }, [])
  const onLeave = useCallback(() => { displaceRef.current = 0 }, [])

  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    mouseRef.current.set(
      (e.clientX - rect.left)  / rect.width,
      1 - (e.clientY - rect.top) / rect.height,
    )
  }, [])

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full ${className ?? ''}`}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onMouseMove={onMove}
    >
      {/* Canvas fills the container, overlays the image */}
      <Canvas
        orthographic
        camera={{ zoom: 100, near: 0.01, far: 100, position: [0, 0, 10] }}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        gl={{ antialias: false, alpha: true }}
        dpr={[1, 1.5]}
      >
        <DisplaceQuad imageUrl={src} displaceRef={displaceRef} mouseRef={mouseRef} />
      </Canvas>

      {/* Fallback accessible img hidden behind the Canvas */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover"
        style={{ visibility: 'hidden' }}
        aria-hidden
      />
    </div>
  )
}
