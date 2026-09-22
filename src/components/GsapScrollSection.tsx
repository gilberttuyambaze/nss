import { type ReactNode, useEffect, useRef } from 'react'
import { loadGsap } from '@/animations/runtime'
import { useReducedMotion } from '@/hooks/useReducedMotion'

type GsapScrollSectionProps = {
  children: ReactNode
  className?: string
  variant?: 'rise' | 'scale'
}

/**
 * One-time entrance animation for a large section. It observes scroll position
 * but never calls scroll APIs, changes wheel behavior, or scrubs the viewport.
 */
export function GsapScrollSection({ children, className, variant = 'rise' }: GsapScrollSectionProps) {
  const sectionRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return
    let cancelled = false
    let revert = () => undefined

    void loadGsap().then(({ gsap }) => {
      const element = sectionRef.current
      if (cancelled || !element) return
      const scope = gsap.context(() => {
        const from = variant === 'scale'
          ? { autoAlpha: 0, scale: 0.985, y: 12 }
          : { autoAlpha: 0, y: 24 }
        gsap.fromTo(element, from, {
          autoAlpha: 1,
          scale: 1,
          y: 0,
          duration: 0.68,
          ease: 'power2.out',
          overwrite: 'auto',
          scrollTrigger: { trigger: element, start: 'top 84%', once: true },
        })
      }, element)
      revert = () => scope.revert()
    }).catch(() => undefined)

    return () => {
      cancelled = true
      revert()
    }
  }, [reducedMotion, variant])

  return <div ref={sectionRef} className={className}>{children}</div>
}

export default GsapScrollSection
