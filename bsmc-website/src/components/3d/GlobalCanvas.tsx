'use client'

import { Canvas } from '@react-three/fiber'
import { Suspense, useEffect } from 'react'
import { PerspectiveCamera, Preload } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { useCanvasStore } from '@/lib/store/canvasStore'
import dynamic from 'next/dynamic'

// We will dynamically import the complex scenes to prevent SSR issues
const LusionClothScene = dynamic(() => import('./LusionClothScene'), { ssr: false })
const ImageDistortionScene = dynamic(() => import('./ImageDistortionScene'), { ssr: false })
const WebGLPageTransitionScene = dynamic(() => import('./WebGLPageTransitionScene'), { ssr: false })

export default function GlobalCanvas() {
  const { setLoaded } = useCanvasStore()

  useEffect(() => {
    // Notify DOM that canvas is ready
    setLoaded(true)
  }, [setLoaded])

  return (
    <div className="fixed top-0 left-0 w-full h-full" style={{ zIndex: 0, pointerEvents: 'none' }}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        dpr={[1, 2]} // Scale depending on device performance
        gl={{ 
          antialias: false, 
          alpha: true,
          powerPreference: "high-performance",
          stencil: false,
          depth: false
        }}
      >
        <Suspense fallback={null}>
          <LusionClothScene />
          <ImageDistortionScene />
          <WebGLPageTransitionScene />
          
          <EffectComposer multisampling={0}>
            <Bloom 
              luminanceThreshold={0.2} 
              mipmapBlur 
              intensity={1.2} 
              resolutionScale={0.5}
            />
          </EffectComposer>
          
          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  )
}
