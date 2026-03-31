'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

export default function CustomCursor() {
  const dotRef      = useRef<HTMLDivElement>(null)
  const ringRef     = useRef<HTMLDivElement>(null)
  const ringTextRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const dot      = dotRef.current
    const ring     = ringRef.current
    const ringText = ringTextRef.current
    if (!dot || !ring || !ringText) return

    // ── positions ──────────────────────────────────────────
    let mouseX = window.innerWidth  / 2
    let mouseY = window.innerHeight / 2
    let ringX  = mouseX
    let ringY  = mouseY

    // dot follows instantly; ring lerps with lag
    const ticker = gsap.ticker.add(() => {
      ringX += (mouseX - ringX) * 0.09
      ringY += (mouseY - ringY) * 0.09
      gsap.set(dot,  { x: mouseX, y: mouseY })
      gsap.set(ring, { x: ringX,  y: ringY  })
    })

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY
    }

    // ── hover detection ────────────────────────────────────
    let currentHover: Element | null = null

    const enterHover = (el: Element) => {
      if (currentHover === el) return
      currentHover = el

      const label = (el as HTMLElement).dataset.cursorText ?? ''
      if (label) {
        ringText.textContent = label
        gsap.to(ringText, { opacity: 1, scale: 1, duration: 0.3, ease: 'power2.out' })
        gsap.to(dot,  { scale: 0, duration: 0.2 })
        gsap.to(ring, { width: 90, height: 90, borderColor: 'rgba(255,255,255,0.6)', duration: 0.4, ease: 'power3.out' })
      } else {
        gsap.to(dot,  { scale: 2.2, duration: 0.35, ease: 'power3.out' })
        gsap.to(ring, { width: 56, height: 56, borderColor: 'rgba(99,165,159,0.8)', duration: 0.35, ease: 'power3.out' })
      }
    }

    const leaveHover = () => {
      if (!currentHover) return
      currentHover = null
      ringText.textContent = ''
      gsap.to(ringText, { opacity: 0, scale: 0, duration: 0.2 })
      gsap.to(dot,  { scale: 1, duration: 0.4, ease: 'elastic.out(1, 0.5)' })
      gsap.to(ring, { width: 40, height: 40, borderColor: 'rgba(255,255,255,0.4)', duration: 0.4, ease: 'power3.out' })
    }

    const onMouseOver = (e: MouseEvent) => {
      const target  = e.target as HTMLElement
      const trigger = target.closest('a, button, [data-cursor-hover], [data-cursor-text]')
      if (trigger) enterHover(trigger)
    }

    const onMouseOut = (e: MouseEvent) => {
      const target  = e.target as HTMLElement
      const trigger = target.closest('a, button, [data-cursor-hover], [data-cursor-text]')
      if (trigger) leaveHover()
    }

    const onMouseDown = () => gsap.to(ring, { scale: 0.8, duration: 0.15 })
    const onMouseUp   = () => gsap.to(ring, { scale: 1,   duration: 0.3, ease: 'elastic.out(1, 0.5)' })

    // ── magnetic buttons ───────────────────────────────────
    const attachMagnetic = () => {
      document.querySelectorAll('[data-magnetic]').forEach(el => {
        const btn = el as HTMLElement
        const onMove = (e: MouseEvent) => {
          const r  = btn.getBoundingClientRect()
          const dx = (e.clientX - (r.left + r.width  / 2)) * 0.38
          const dy = (e.clientY - (r.top  + r.height / 2)) * 0.38
          gsap.to(btn, { x: dx, y: dy, duration: 0.5, ease: 'power3.out' })
        }
        const onLeave = () => {
          gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' })
        }
        btn.addEventListener('mousemove',  onMove)
        btn.addEventListener('mouseleave', onLeave)
        ;(btn as HTMLElement & { _magnetCleanup?: () => void })._magnetCleanup = () => {
          btn.removeEventListener('mousemove',  onMove)
          btn.removeEventListener('mouseleave', onLeave)
        }
      })
    }

    attachMagnetic()

    // re-attach if new [data-magnetic] elements appear (navigation overlay etc.)
    // debounced to avoid triggering on every scroll-driven DOM mutation
    let raf: number | null = null
    const observer = new MutationObserver(() => {
      if (raf) return
      raf = requestAnimationFrame(() => { attachMagnetic(); raf = null })
    })
    observer.observe(document.body, { childList: true, subtree: false })

    window.addEventListener('mousemove',  onMouseMove)
    window.addEventListener('mouseover',  onMouseOver)
    window.addEventListener('mouseout',   onMouseOut)
    window.addEventListener('mousedown',  onMouseDown)
    window.addEventListener('mouseup',    onMouseUp)

    return () => {
      gsap.ticker.remove(ticker)
      observer.disconnect()
      window.removeEventListener('mousemove',  onMouseMove)
      window.removeEventListener('mouseover',  onMouseOver)
      window.removeEventListener('mouseout',   onMouseOut)
      window.removeEventListener('mousedown',  onMouseDown)
      window.removeEventListener('mouseup',    onMouseUp)
    }
  }, [])

  return (
    <>
      {/* dot: mix-blend-mode difference = inverts colours underneath */}
      <div ref={dotRef} className="cursor-dot" />

      {/* lagging ring + optional label */}
      <div ref={ringRef} className="cursor-ring">
        <span ref={ringTextRef} className="cursor-ring-text" />
      </div>
    </>
  )
}
