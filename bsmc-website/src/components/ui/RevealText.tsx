'use client'

import { useEffect, useRef, ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

interface RevealTextProps {
  children: ReactNode
  className?: string
  delay?: number
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div'
}

gsap.registerPlugin(ScrollTrigger)

export default function RevealText({
  children,
  className = '',
  delay = 0,
  as: Tag = 'div',
}: RevealTextProps) {
  const wrapRef  = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const wrap  = wrapRef.current
    const inner = innerRef.current
    if (!wrap || !inner) return

    gsap.set(inner, { yPercent: 110 })
    const tween = gsap.to(inner, {
      yPercent: 0,
      duration: 1.1,
      delay,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: wrap,
        start: 'top 88%',
      },
    })

    return () => {
      tween.kill()
      ScrollTrigger.getAll().forEach(t => {
        if (t.vars.trigger === wrap) t.kill()
      })
    }
  }, [delay])

  return (
    <div ref={wrapRef} className={`reveal-container ${className}`}>
      <Tag ref={innerRef as never} className="reveal-text">
        {children}
      </Tag>
    </div>
  )
}
