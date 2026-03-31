/**
 * Module-level singleton that bridges GSAP ScrollTrigger (React) and
 * Three.js useFrame loops — plain object so it never triggers re-renders.
 */
export const scrollState = {
  heroProgress: 0, // 0 → 1 as user scrolls through the hero section
}
