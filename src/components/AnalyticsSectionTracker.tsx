import { useEffect } from 'react'
import { trackSectionView } from '@/lib/analytics'

export function AnalyticsSectionTracker({ ids }: { ids: string[] }) {
  useEffect(() => {
    const seen = new Set<string>()
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const id = entry.target.id
        if (entry.isIntersecting && id && !seen.has(id)) {
          seen.add(id)
          trackSectionView(id)
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.35 })
    ids.forEach((id) => {
      const node = document.getElementById(id)
      if (node) observer.observe(node)
    })
    return () => observer.disconnect()
  }, [ids])
  return null
}
