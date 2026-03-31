'use client'

import { useRef, useMemo, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useCanvasStore } from '@/lib/store/canvasStore'
import { mouseState } from '@/lib/mouseState'
import { gsap } from 'gsap'

// Complex liquid distortion shader matching Lusion's portfolio hover effect
const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = `
  uniform sampler2D tDiffuse;
  uniform float uHover;
  uniform float uTime;
  
  varying vec2 vUv;

  // Lusion-style mathematical displacement without needing external textures
  float rand(vec2 n) { 
    return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453);
  }
  
  float noise(vec2 p){
    vec2 ip = floor(p);
    vec2 u = fract(p);
    u = u*u*(3.0-2.0*u);
    float res = mix(
      mix(rand(ip),rand(ip+vec2(1.0,0.0)),u.x),
      mix(rand(ip+vec2(0.0,1.0)),rand(ip+vec2(1.0,1.0)),u.x),u.y);
    return res*res;
  }

  void main() {
    // Generate organic fluid motion map
    vec2 noiseUV = vUv * 4.0;
    float n1 = noise(noiseUV + uTime * 0.5);
    float n2 = noise(noiseUV - uTime * 0.4);
    vec2 disp = vec2(n1, n2) * 2.0 - 1.0;
    
    // Stretch apart as uHover goes 0 -> 1 -> goes away at 1
    float strength = (1.0 - uHover) * 0.2;
    
    // RGB Chromatic Aberration during pull
    vec2 offset = disp * strength;
    float r = texture2D(tDiffuse, vUv + offset).r;
    float g = texture2D(tDiffuse, vUv).g;
    float b = texture2D(tDiffuse, vUv - offset).b;
    
    vec4 finalColor = vec4(r, g, b, 1.0);
    
    gl_FragColor = finalColor;
    
    // Alpha mask edge smoothing
    float edgeAlpha = smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x) * 
                      smoothstep(0.0, 0.1, vUv.y) * smoothstep(1.0, 0.9, vUv.y);

    gl_FragColor.a = uHover * edgeAlpha;
  }
`

export default function ImageDistortionScene() {
  const meshRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const { viewport } = useThree()
  
  const hoveredImage = useCanvasStore(state => state.hoveredImage)
  
  const uniforms = useMemo(() => ({
    tDiffuse: { value: null },
    uHover: { value: 0.0 },      
    uTime: { value: 0.0 }
  }), [])

  const textureLoader = useMemo(() => new THREE.TextureLoader(), [])
  
  useEffect(() => {
    if (hoveredImage) {
      textureLoader.load(hoveredImage, (tex) => {
        if (materialRef.current) {
          materialRef.current.uniforms.tDiffuse.value = tex
          gsap.to(materialRef.current.uniforms.uHover, {
            value: 1.0,
            duration: 0.8,
            ease: 'power3.out'
          })
        }
      })
    } else {
      if (materialRef.current) {
        gsap.to(materialRef.current.uniforms.uHover, {
          value: 0.0,
          duration: 0.5,
          ease: 'power3.in',
        })
      }
    }
  }, [hoveredImage, textureLoader])

  const targetX = useRef(0)
  const targetY = useRef(0)

  useFrame((state) => {
    if (meshRef.current && materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime

      // Only track if visible to save calculations
      if (materialRef.current.uniforms.uHover.value > 0.01) {
        const targetMouseX = (mouseState.x * viewport.width) / 2
        const targetMouseY = (mouseState.y * viewport.height) / 2
        
        // Parallax cursor pull
        targetX.current += (targetMouseX - targetX.current) * 0.08
        targetY.current += (targetMouseY - targetY.current) * 0.08
        
        meshRef.current.position.x = targetX.current + 1.2 // offset to the right of cursor
        meshRef.current.position.y = targetY.current - 0.5
        
        // slight tilt based on acceleration
        const accX = targetMouseX - targetX.current
        const accY = targetMouseY - targetY.current
        meshRef.current.rotation.y = accX * 0.1
        meshRef.current.rotation.x = -accY * 0.1
      }
    }
  })

  // Set the plane geometry based on a roughly 16:9 ratio in viewport units
  // viewport.width / 4 is exactly 1/4th of screen
  const w = viewport.width * 0.35
  const h = w * 0.65

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[w, h, 32, 32]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent={true}
        depthTest={false}
      />
    </mesh>
  )
}
