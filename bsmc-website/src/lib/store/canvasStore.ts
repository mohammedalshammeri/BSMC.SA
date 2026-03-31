import { create } from 'zustand'

interface CanvasState {
  isLoaded: boolean
  setLoaded: (loaded: boolean) => void
  scrollProgress: number
  setScrollProgress: (progress: number) => void
  hoveredImage: string | null
  setHoveredImage: (img: string | null) => void
}

export const useCanvasStore = create<CanvasState>((set) => ({
  isLoaded: false,
  setLoaded: (isLoaded) => set({ isLoaded }),
  scrollProgress: 0,
  setScrollProgress: (scrollProgress) => set({ scrollProgress }),
  hoveredImage: null,
  setHoveredImage: (img) => set({ hoveredImage: img }),
}))
