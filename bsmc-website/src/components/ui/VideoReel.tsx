'use client'

/**
 * VideoReel — full-screen modal video overlay, Lusion-style.
 *
 * Usage:  <VideoReel src="/reel.mp4" />
 *
 * The button itself is rendered inline.  When clicked it opens a full-screen
 * curtain overlay that fades in, then auto-plays the video.  ESC or the ×
 * button closes it.  Falls back gracefully when no src is provided.
 */

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { cn } from '@/lib/utils'

interface VideoReelProps {
  /** Absolute URL or path to the video file (mp4 recommended). */
  src?: string
  /** Label shown inside the button */
  label?: string
}

export default function VideoReel({ src, label = 'Play Reel' }: VideoReelProps) {
  const [open, setOpen] = useState(false)
  const overlayRef = useRef<HTMLDivElement>(null)
  const innerRef   = useRef<HTMLDivElement>(null)
  const videoRef   = useRef<HTMLVideoElement>(null)

  // Open animation
  useEffect(() => {
    if (!overlayRef.current || !innerRef.current) return

    if (open) {
      document.body.style.overflow = 'hidden'
      gsap.fromTo(overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.45, ease: 'power3.out' }
      )
      gsap.fromTo(innerRef.current,
        { scale: 0.9, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.5, ease: 'power3.out', delay: 0.1 }
      )
      videoRef.current?.play().catch(() => {/* autoplay blocked — ok */})
    } else {
      document.body.style.overflow = ''
    }
  }, [open])

  // ESC key closes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const close = () => {
    if (!overlayRef.current) { setOpen(false); return }
    gsap.to(overlayRef.current, {
      opacity: 0,
      duration: 0.35,
      ease: 'power3.in',
      onComplete: () => setOpen(false),
    })
    videoRef.current?.pause()
  }

  return (
    <>
      {/* ── Trigger button ── */}
      <button
        onClick={() => setOpen(true)}
        className={cn(
          'group relative flex items-center gap-3',
          'font-mono text-xs tracking-[0.3em] text-white/60 uppercase',
          'hover:text-white transition-colors duration-300',
        )}
        aria-label="Play showreel"
      >
        {/* Animated ring */}
        <span className={cn(
          'relative flex shrink-0 items-center justify-center',
          'w-10 h-10 rounded-full border border-white/25',
          'group-hover:border-[var(--bsmc-gold)] transition-colors duration-300',
        )}>
          {/* Play triangle */}
          <svg width="10" height="12" viewBox="0 0 10 12" fill="none">
            <path d="M1 1l8 5-8 5V1z" fill="currentColor" stroke="currentColor"
              strokeWidth="1" strokeLinejoin="round"
              className="text-[var(--bsmc-gold)]"
            />
          </svg>
          {/* Pulse ring */}
          <span
            className="absolute inset-0 rounded-full border border-[var(--bsmc-gold)]/30 animate-ping"
            style={{ animationDuration: '2.5s' }}
          />
        </span>
        {label}
      </button>

      {/* ── Full-screen overlay ── */}
      {open && (
        <div
          ref={overlayRef}
          className="fixed inset-0 z-[9999] bg-[#060e0c] flex items-center justify-center"
          onClick={(e) => { if (e.target === overlayRef.current) close() }}
        >
          {/* Close button */}
          <button
            onClick={close}
            className={cn(
              'absolute top-6 right-8 z-10',
              'font-mono text-[10px] tracking-[0.3em] text-white/50 uppercase',
              'hover:text-white transition-colors duration-300',
              'flex items-center gap-2',
            )}
            aria-label="Close reel"
          >
            <span className="text-lg leading-none">×</span> Close
          </button>

          {/* Video container */}
          <div
            ref={innerRef}
            className="relative w-full max-w-5xl mx-6 aspect-video bg-white/50 overflow-hidden"
          >
            {src ? (
              <video
                ref={videoRef}
                src={src}
                className="w-full h-full object-cover"
                loop
                playsInline
                controls={false}
              />
            ) : (
              /* Placeholder when no src is provided */
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                <p className="font-mono text-xs tracking-[0.4em] text-[var(--bsmc-gold)] uppercase">
                  Reel — Coming Soon
                </p>
                <p className="font-mono text-[10px] text-white/25 tracking-widest uppercase">
                  Add your video to /public/reel.mp4
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
