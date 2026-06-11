"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

interface Vector2D {
  x: number
  y: number
}

class Particle {
  pos: Vector2D = { x: 0, y: 0 }
  vel: Vector2D = { x: 0, y: 0 }
  acc: Vector2D = { x: 0, y: 0 }
  target: Vector2D = { x: 0, y: 0 }

  closeEnoughTarget = 100
  maxSpeed = 1.0
  maxForce = 0.1
  particleSize = 10
  isKilled = false

  startColor = { r: 0, g: 0, b: 0 }
  targetColor = { r: 0, g: 0, b: 0 }
  colorWeight = 0
  colorBlendRate = 0.01

  move() {
    let proximityMult = 1
    const distance = Math.sqrt(
      Math.pow(this.pos.x - this.target.x, 2) + Math.pow(this.pos.y - this.target.y, 2),
    )

    if (distance < this.closeEnoughTarget) {
      proximityMult = distance / this.closeEnoughTarget
    }

    const towardsTarget = {
      x: this.target.x - this.pos.x,
      y: this.target.y - this.pos.y,
    }

    const magnitude = Math.sqrt(towardsTarget.x * towardsTarget.x + towardsTarget.y * towardsTarget.y)
    if (magnitude > 0) {
      towardsTarget.x = (towardsTarget.x / magnitude) * this.maxSpeed * proximityMult
      towardsTarget.y = (towardsTarget.y / magnitude) * this.maxSpeed * proximityMult
    }

    const steer = {
      x: towardsTarget.x - this.vel.x,
      y: towardsTarget.y - this.vel.y,
    }

    const steerMagnitude = Math.sqrt(steer.x * steer.x + steer.y * steer.y)
    if (steerMagnitude > 0) {
      steer.x = (steer.x / steerMagnitude) * this.maxForce
      steer.y = (steer.y / steerMagnitude) * this.maxForce
    }

    this.acc.x += steer.x
    this.acc.y += steer.y

    this.vel.x += this.acc.x
    this.vel.y += this.acc.y
    this.pos.x += this.vel.x
    this.pos.y += this.vel.y
    this.acc.x = 0
    this.acc.y = 0
  }

  draw(ctx: CanvasRenderingContext2D, drawAsPoints: boolean, pointSize = 2) {
    if (this.colorWeight < 1.0) {
      this.colorWeight = Math.min(this.colorWeight + this.colorBlendRate, 1.0)
    }

    const currentColor = {
      r: Math.round(this.startColor.r + (this.targetColor.r - this.startColor.r) * this.colorWeight),
      g: Math.round(this.startColor.g + (this.targetColor.g - this.startColor.g) * this.colorWeight),
      b: Math.round(this.startColor.b + (this.targetColor.b - this.startColor.b) * this.colorWeight),
    }

    ctx.fillStyle = `rgb(${currentColor.r}, ${currentColor.g}, ${currentColor.b})`

    if (drawAsPoints) {
      const size = Math.max(1, pointSize)
      ctx.fillRect(this.pos.x, this.pos.y, size, size)
    } else {
      ctx.beginPath()
      ctx.arc(this.pos.x, this.pos.y, this.particleSize / 2, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  kill(width: number, height: number) {
    if (!this.isKilled) {
      const randomPos = this.generateRandomPos(width / 2, height / 2, (width + height) / 2)
      this.target.x = randomPos.x
      this.target.y = randomPos.y

      this.startColor = {
        r: this.startColor.r + (this.targetColor.r - this.startColor.r) * this.colorWeight,
        g: this.startColor.g + (this.targetColor.g - this.startColor.g) * this.colorWeight,
        b: this.startColor.b + (this.targetColor.b - this.startColor.b) * this.colorWeight,
      }
      this.targetColor = { r: 0, g: 0, b: 0 }
      this.colorWeight = 0

      this.isKilled = true
    }
  }

  private generateRandomPos(x: number, y: number, mag: number): Vector2D {
    const randomX = Math.random() * 1000
    const randomY = Math.random() * 500

    const direction = {
      x: randomX - x,
      y: randomY - y,
    }

    const magnitude = Math.sqrt(direction.x * direction.x + direction.y * direction.y)
    if (magnitude > 0) {
      direction.x = (direction.x / magnitude) * mag
      direction.y = (direction.y / magnitude) * mag
    }

    return {
      x: x + direction.x,
      y: y + direction.y,
    }
  }
}

const BSMC_COLORS = [
  { r: 106, g: 167, b: 163 },
  { r: 201, g: 169, b: 92 },
  { r: 255, g: 255, b: 255 },
  { r: 13, g: 58, b: 71 },
]

const DEFAULT_WORDS = ["BSMC", "تقنية", "تسويق", "فعاليات"]

const ARABIC_RE = /[\u0600-\u06FF]/

function pickBrandColor(preferBright = false) {
  if (preferBright) {
    const bright = BSMC_COLORS.filter((c) => c.r >= 100 || c.g >= 150)
    return bright[Math.floor(Math.random() * bright.length)] ?? BSMC_COLORS[2]
  }
  return BSMC_COLORS[Math.floor(Math.random() * BSMC_COLORS.length)]
}

function getBackgroundCanvasSize(container: HTMLElement) {
  const viewW = Math.max(container.clientWidth, window.innerWidth, 1)
  const viewH = Math.max(container.clientHeight, window.innerHeight, 1)
  const maxW = 1280
  const maxH = 720
  const scale = Math.min(1, maxW / viewW, maxH / viewH)
  return {
    width: Math.max(2, Math.floor(viewW * scale)),
    height: Math.max(2, Math.floor(viewH * scale)),
  }
}

function canvasFont(word: string, fontSize: number) {
  if (ARABIC_RE.test(word)) {
    return `900 ${fontSize}px "Noto Kufi Arabic", "Noto Sans Arabic", sans-serif`
  }
  return `900 ${fontSize}px Montserrat, "Arial Black", Arial, sans-serif`
}

/** Largest font that fits inside the screen frame (centered word) */
function fitFontToScreen(
  ctx: CanvasRenderingContext2D,
  word: string,
  screenW: number,
  screenH: number,
) {
  const maxW = screenW * 0.58
  const maxH = screenH * 0.26
  let lo = 12
  let hi = Math.max(12, Math.floor(maxH))
  let best = lo

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    ctx.font = canvasFont(word, mid)
    const w = ctx.measureText(word).width
    if (w <= maxW && mid <= maxH) {
      best = mid
      lo = mid + 1
    } else {
      hi = mid - 1
    }
  }

  return best
}

export interface ParticleTextEffectProps {
  words?: string[]
  className?: string
  /** Show interaction hint below canvas */
  showHint?: boolean
  /** Embed as a subtle full-bleed layer (e.g. hero background) */
  variant?: 'standalone' | 'background'
}

export function ParticleTextEffect({
  words = DEFAULT_WORDS,
  className,
  showHint = false,
  variant = 'standalone',
}: ParticleTextEffectProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number | undefined>(undefined)
  const particlesRef = useRef<Particle[]>([])
  const frameCountRef = useRef(0)
  const wordIndexRef = useRef(0)
  const wordsRef = useRef(words)
  const mouseRef = useRef({ x: 0, y: 0, isPressed: false, isRightClick: false })

  const isBackground = variant === 'background'
  const pixelSteps = isBackground ? 3 : 6
  const drawAsPoints = true
  const pointSize = isBackground ? 4 : 2

  wordsRef.current = words

  const applyBackgroundSpeed = (particle: Particle, fontSize: number) => {
    particle.maxSpeed = Math.random() * 6 + 6
    particle.maxForce = particle.maxSpeed * 0.075
    particle.closeEnoughTarget = Math.max(18, fontSize * 0.45)
    particle.colorBlendRate = Math.random() * 0.055 + 0.02
  }

  const generateRandomPos = (x: number, y: number, mag: number): Vector2D => {
    const randomX = Math.random() * 1000
    const randomY = Math.random() * 500

    const direction = {
      x: randomX - x,
      y: randomY - y,
    }

    const magnitude = Math.sqrt(direction.x * direction.x + direction.y * direction.y)
    if (magnitude > 0) {
      direction.x = (direction.x / magnitude) * mag
      direction.y = (direction.y / magnitude) * mag
    }

    return {
      x: x + direction.x,
      y: y + direction.y,
    }
  }

  const nextWord = (word: string, canvas: HTMLCanvasElement) => {
    const offscreenCanvas = document.createElement("canvas")
    offscreenCanvas.width = canvas.width
    offscreenCanvas.height = canvas.height
    const offscreenCtx = offscreenCanvas.getContext("2d")
    if (!offscreenCtx) return

    const fontSize = isBackground
      ? fitFontToScreen(offscreenCtx, word, canvas.width, canvas.height)
      : Math.min(canvas.width * 0.14, 120)
    offscreenCtx.fillStyle = "white"
    offscreenCtx.font = canvasFont(word, fontSize)
    offscreenCtx.textAlign = "center"
    offscreenCtx.textBaseline = "middle"
    offscreenCtx.fillText(word, canvas.width / 2, canvas.height / 2)

    const imageData = offscreenCtx.getImageData(0, 0, canvas.width, canvas.height)
    const pixels = imageData.data
    if (pixels.length === 0) return
    const newColor = pickBrandColor(isBackground)
    const particles = particlesRef.current
    let particleIndex = 0

    const coordsIndexes: number[] = []
    for (let i = 0; i < pixels.length; i += pixelSteps * 4) {
      coordsIndexes.push(i)
    }

    for (let i = coordsIndexes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[coordsIndexes[i], coordsIndexes[j]] = [coordsIndexes[j], coordsIndexes[i]]
    }

    for (const coordIndex of coordsIndexes) {
      const pixelIndex = coordIndex
      const alpha = pixels[pixelIndex + 3]

      if (alpha > 0) {
        const x = (pixelIndex / 4) % canvas.width
        const y = Math.floor(pixelIndex / 4 / canvas.width)

        let particle: Particle

        if (particleIndex < particles.length) {
          particle = particles[particleIndex]
          particle.isKilled = false
          if (isBackground) applyBackgroundSpeed(particle, fontSize)
          particleIndex++
        } else {
          particle = new Particle()

          const randomPos = generateRandomPos(
            canvas.width / 2,
            canvas.height / 2,
            (canvas.width + canvas.height) / 2,
          )
          particle.pos.x = randomPos.x
          particle.pos.y = randomPos.y

          particle.maxSpeed = isBackground ? Math.random() * 10 + 9 : Math.random() * 6 + 4
          particle.maxForce = particle.maxSpeed * (isBackground ? 0.09 : 0.05)
          particle.particleSize = Math.random() * 6 + 6
          particle.colorBlendRate = isBackground
            ? Math.random() * 0.055 + 0.02
            : Math.random() * 0.0275 + 0.0025
          if (isBackground) applyBackgroundSpeed(particle, fontSize)

          particles.push(particle)
        }

        particle.startColor = {
          r: particle.startColor.r + (particle.targetColor.r - particle.startColor.r) * particle.colorWeight,
          g: particle.startColor.g + (particle.targetColor.g - particle.startColor.g) * particle.colorWeight,
          b: particle.startColor.b + (particle.targetColor.b - particle.startColor.b) * particle.colorWeight,
        }
        particle.targetColor = newColor
        particle.colorWeight = 0

        particle.target.x = x
        particle.target.y = y
      }
    }

    for (let i = particleIndex; i < particles.length; i++) {
      particles[i].kill(canvas.width, canvas.height)
    }
  }

  const resizeCanvas = () => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return false

    let width: number
    let height: number

    if (isBackground) {
      ;({ width, height } = getBackgroundCanvasSize(container))
    } else {
      const displayWidth = Math.max(container.clientWidth, 1)
      width = Math.min(displayWidth, 1000)
      height = Math.round(width * 0.5)
    }

    if (width < 2 || height < 2) return false

    canvas.width = width
    canvas.height = height
    frameCountRef.current = 0
    nextWord(wordsRef.current[wordIndexRef.current], canvas)
    return true
  }

  useEffect(() => {
    wordIndexRef.current = 0
    frameCountRef.current = 0
    const canvas = canvasRef.current
    if (canvas && canvas.width >= 2 && canvas.height >= 2) {
      nextWord(words[0], canvas)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset when word list changes
  }, [words.join('|')])

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    let cancelled = false
    let started = false
    let lastWidth = 0
    let lastHeight = 0
    let resizeTimer: ReturnType<typeof setTimeout> | undefined

    const animate = () => {
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        animationRef.current = requestAnimationFrame(animate)
        return
      }

      const particles = particlesRef.current

      ctx.fillStyle = isBackground ? 'rgba(7, 27, 34, 0.035)' : 'rgba(13, 58, 71, 0.12)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i]
        particle.move()
        particle.draw(ctx, drawAsPoints, pointSize)

        if (particle.isKilled) {
          if (
            particle.pos.x < 0 ||
            particle.pos.x > canvas.width ||
            particle.pos.y < 0 ||
            particle.pos.y > canvas.height
          ) {
            particles.splice(i, 1)
          }
        }
      }

      if (!isBackground && mouseRef.current.isPressed && mouseRef.current.isRightClick) {
        particles.forEach((particle) => {
          const distance = Math.sqrt(
            Math.pow(particle.pos.x - mouseRef.current.x, 2) +
              Math.pow(particle.pos.y - mouseRef.current.y, 2),
          )
          if (distance < 50) {
            particle.kill(canvas.width, canvas.height)
          }
        })
      }

      frameCountRef.current++
      const wordInterval = isBackground ? 180 : 240
      if (frameCountRef.current >= wordInterval) {
        frameCountRef.current = 0
        const currentWords = wordsRef.current
        wordIndexRef.current = (wordIndexRef.current + 1) % currentWords.length
        nextWord(currentWords[wordIndexRef.current], canvas)
      }

      animationRef.current = requestAnimationFrame(animate)
    }

    const start = () => {
      if (cancelled || started) return
      wordIndexRef.current = 0
      frameCountRef.current = 0
      const ok = resizeCanvas()
      if (!ok) {
        window.setTimeout(start, 50)
        return
      }
      lastWidth = container.clientWidth
      lastHeight = container.clientHeight
      started = true
      animate()
    }

    const boot = async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready
      }
      if (cancelled) return
      requestAnimationFrame(() => requestAnimationFrame(start))
    }

    boot()

    const scaleMouse = (clientX: number, clientY: number, rect: DOMRect) => {
      const scaleX = canvas.width / rect.width
      const scaleY = canvas.height / rect.height
      mouseRef.current.x = (clientX - rect.left) * scaleX
      mouseRef.current.y = (clientY - rect.top) * scaleY
    }

    const handleMouseDown = (e: MouseEvent) => {
      mouseRef.current.isPressed = true
      mouseRef.current.isRightClick = e.button === 2
      scaleMouse(e.clientX, e.clientY, canvas.getBoundingClientRect())
    }

    const handleMouseUp = () => {
      mouseRef.current.isPressed = false
      mouseRef.current.isRightClick = false
    }

    const handleMouseMove = (e: MouseEvent) => {
      scaleMouse(e.clientX, e.clientY, canvas.getBoundingClientRect())
    }

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault()
    }

    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => {
        const w = container.clientWidth
        const h = container.clientHeight
        if (w >= 2 && h >= 2 && (w !== lastWidth || h !== lastHeight)) {
          lastWidth = w
          lastHeight = h
          resizeCanvas()
        }
      }, 150)
    })

    if (!isBackground) {
      canvas.addEventListener("mousedown", handleMouseDown)
      canvas.addEventListener("mouseup", handleMouseUp)
      canvas.addEventListener("mousemove", handleMouseMove)
      canvas.addEventListener("contextmenu", handleContextMenu)
    }

    ro.observe(container)

    return () => {
      cancelled = true
      clearTimeout(resizeTimer)
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      animationRef.current = undefined
      if (!isBackground) {
        canvas.removeEventListener("mousedown", handleMouseDown)
        canvas.removeEventListener("mouseup", handleMouseUp)
        canvas.removeEventListener("mousemove", handleMouseMove)
        canvas.removeEventListener("contextmenu", handleContextMenu)
      }
      ro.disconnect()
    }
  }, [isBackground])

  return (
    <div
      ref={containerRef}
      className={cn(
        isBackground
          ? 'pointer-events-none absolute inset-0 h-full w-full'
          : 'flex w-full flex-col items-center justify-center',
        className,
      )}
    >
      <canvas
        ref={canvasRef}
        className={cn(
          isBackground
            ? 'h-full w-full opacity-[0.88]'
            : 'w-full rounded-2xl border border-white/10 shadow-2xl',
        )}
        style={
          isBackground
            ? { width: '100%', height: '100%', display: 'block' }
            : { maxWidth: '1000px', aspectRatio: '2 / 1' }
        }
      />
      {showHint && (
        <p className="mt-4 max-w-md text-center text-xs text-white/45">
          انقر بالزر الأيمن وحرّك الماوس لتفريق الجسيمات • الكلمات تتغير تلقائياً كل 4 ثوانٍ
        </p>
      )}
    </div>
  )
}
