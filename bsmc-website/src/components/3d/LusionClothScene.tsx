'use client'

import { useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useCanvasStore } from '@/lib/store/canvasStore'
import { mouseState } from '@/lib/mouseState'

const clothVertexShader = `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uScroll;
  
  varying vec2 vUv;
  varying vec3 vNormal;
  varying float vElevation;

  // Simplex 3D Noise 
  vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}
  float snoise(vec3 v){ 
    const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
    const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy) );
    vec3 x0 = v - i + dot(i, C.xxx) ;
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min( g.xyz, l.zxy );
    vec3 i2 = max( g.xyz, l.zxy );
    vec3 x1 = x0 - i1 + 1.0 * C.xxx;
    vec3 x2 = x0 - i2 + 2.0 * C.xxx;
    vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
    i = mod(i, 289.0 ); 
    vec4 p = permute( permute( permute( 
               i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
             + i.y + vec4(0.0, i1.y, i2.y, 1.0 )) 
             + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
    float n_ = 1.0/7.0; 
    vec3  ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z *ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_ );
    vec4 x = x_ *ns.x + ns.yyyy;
    vec4 y = y_ *ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4( x.xy, y.xy );
    vec4 b1 = vec4( x.zw, y.zw );
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
    vec3 p0 = vec3(a0.xy,h.x);
    vec3 p1 = vec3(a0.zw,h.y);
    vec3 p2 = vec3(a1.xy,h.z);
    vec3 p3 = vec3(a1.zw,h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), 
                                  dot(p2,x2), dot(p3,x3) ) );
  }

  void main() {
    vUv = uv;
    vNormal = normal;

    vec3 pos = position;
    
    // Smooth scrolling distortion
    float scrollDistortion = uScroll * 0.5;
    
    // Mouse proximity displacement
    float dist = distance(uv, uMouse);
    float mouseEffect = smoothstep(0.4, 0.0, dist) * 1.5;

    // Complex organic noise combining time, position and mouse 
    float elevation = snoise(vec3(pos.x * 2.0, pos.y * 2.0, uTime * 0.2)) * 0.4;
    elevation += snoise(vec3(pos.x * 4.0 - uTime * 0.1, pos.y * 4.0, uTime * 0.2)) * 0.1;
    
    elevation += mouseEffect;
    
    pos.z += elevation;
    vElevation = elevation;

    // Parallax effect based on scroll
    pos.y += uScroll * 2.0;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const clothFragmentShader = `
  uniform float uTime;
  uniform vec3 uColorStart;
  uniform vec3 uColorEnd;
  
  varying vec2 vUv;
  varying vec3 vNormal;
  varying float vElevation;

  void main() {
    // Beautiful bioluminescent gradient mapping
    float mixStrength = (vElevation + 0.4) * 0.8;
    vec3 color = mix(uColorStart, uColorEnd, mixStrength);
    
    // Fake specular / volumetric rim lighting
    float rim = 1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0);
    rim = smoothstep(0.6, 1.0, rim);
    color += vec3(0.1, 0.3, 0.4) * rim * 2.0;
    
    // Deep black base for Lusion style
    vec3 finalColor = mix(vec3(0.0), color, mixStrength + 0.2);

    gl_FragColor = vec4(finalColor, 1.0);
  }
`

export default function LusionClothScene() {
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const { viewport } = useThree()
  
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uScroll: { value: 0 },
    uColorStart: { value: new THREE.Color('#060e0c') }, // BSMC Dark Base
    uColorEnd: { value: new THREE.Color('var(--bsmc-gold)') }    // BSMC Teal Highlight
  }), [])

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime
      
      // Update mouse using globally tracked mouse state
      const targetMouseX = mouseState.x * 0.5 + 0.5; // NDC to 0-1
      const targetMouseY = mouseState.y * 0.5 + 0.5;
      
      // Smooth lerp mouse
      materialRef.current.uniforms.uMouse.value.x += (targetMouseX - materialRef.current.uniforms.uMouse.value.x) * 0.05
      materialRef.current.uniforms.uMouse.value.y += (targetMouseY - materialRef.current.uniforms.uMouse.value.y) * 0.05
      
      // Update scroll from lenis or zustand store (simplified here, in reality would use useScroll)
      const scrollY = window.scrollY / window.innerHeight
      materialRef.current.uniforms.uScroll.value = scrollY
    }
  })

  return (
    <mesh>
      {/* High resolution plane for rich vertex displacement */}
      <planeGeometry args={[viewport.width * 1.5, viewport.height * 1.5, 128, 128]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={clothVertexShader}
        fragmentShader={clothFragmentShader}
        uniforms={uniforms}
        wireframe={false}
        transparent={true}
      />
    </mesh>
  )
}
