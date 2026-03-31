/**
 * Module-level singleton that bridges DOM mousemove events (React)
 * and Three.js useFrame loops — plain object so it never triggers re-renders.
 *
 * Values are in normalised device coordinates: -1 to +1 on each axis.
 */
export const mouseState = {
  x: 0,
  y: 0,
}
