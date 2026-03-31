'use client'

import { useRef, useMemo, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { gsap } from 'gsap'
import { usePathname } from 'next/navigation'

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0); // Fullscreen quad
  }
`

const fragmentShader = `
  uniform float uProgress;
  uniform vec3 uColor;
  
  varying vec2 vUv;

  void main() {
    // Curvature mask based on progress
    float curvature = sin(uProgress * 3.1415) * 0.2;
    float wave = vUv.y + curvature * sin(vUv.x * 3.1415);
    
    // Smooth step for wipe effect
    float alpha = smoothstep(wave - 0.1, wave + 0.1, uProgress * 1.4 - 0.2);
    
    gl_FragColor = vec4(uColor, alpha);
  }
`

export default function WebGLPageTransitionScene() {
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const pathname = usePathname()
  
  const uniforms = useMemo(() => ({
    uProgress: { value: 0.0 }, // 0 = invisible, 1 = fully covering
    uColor: { value: new THREE.Color('#060e0c') } 
  }), [])

  // Whenever route changes, trigger the WebGL curtain
  useEffect(() => {
    if (!materialRef.current) return
    
    // Entrance: 1 -> 0
    gsap.fromTo(materialRef.current.uniforms.uProgress, 
      { value: 1.0 }, 
      { value: 0.0, duration: 1.2, ease: 'power4.inOut', delay: 0.1 }
    )
    
    // This is purely visual entering. Since we do hard navigation via Next.js <Link>, 
    // the unmounting/mounting handles the "exit" mostly. 
    // If we intercepted links properly, we would do an exit animation here first.
  }, [pathname])

  return (
    <mesh renderOrder={9999}>
      <planeGeometry args={[2, 2]} /> 
      {/* 2,2 in clip space covers entire screen natively if we skip projection (done in vert shader) */}
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent={true}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  )
}
