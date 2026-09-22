import { useCallback, useRef, type PointerEvent } from 'react'
import { useReducedMotion } from './useReducedMotion'

export function useMagnetic<T extends HTMLElement>(strength = 0.12) {
  const ref = useRef<T | null>(null)
  const reducedMotion = useReducedMotion()
  const onPointerMove = useCallback((event: PointerEvent<T>) => {
    if (reducedMotion || event.pointerType === 'touch') return
    const node = ref.current
    if (!node) return
    const bounds = node.getBoundingClientRect()
    node.style.transform = `translate3d(${(event.clientX - (bounds.left + bounds.width / 2)) * strength}px, ${(event.clientY - (bounds.top + bounds.height / 2)) * strength}px, 0)`
  }, [reducedMotion, strength])
  const onPointerLeave = useCallback(() => { if (ref.current) ref.current.style.transform = '' }, [])
  return { ref, onPointerMove, onPointerLeave }
}
