// ============================================================
// PROTECTED COMPONENT — DO NOT MODIFY WITHOUT EXPLICIT INSTRUCTION
// This is the lazy-loading wrapper for the NSS Campus Satellite Map.
// Do not change: map provider, satellite imagery, coordinates,
// markers, controls, layout, interactions, or data.
// ============================================================
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { ScrollReveal, ScrollRevealContainer } from './ScrollReveal'

const CampusMap = lazy(() => import('./CampusMap'))

interface GalleryImage { src: string; title: string; category: string }
const galleryImages: GalleryImage[] = [
  { src: '/images/slider1.jpg', title: 'Main Campus Assembly & Classrooms', category: 'Campus' },
  { src: '/images/slider2.jpg', title: 'Science Laboratory Practical Session', category: 'Laboratories' },
  { src: '/images/student.webp', title: 'Student Teamwork & Athletics Grounds', category: 'Sports & Life' },
  { src: '/images/class.jpeg', title: 'Digital ICT & Technology Workstations', category: 'ICT Hub' },
]

function CampusMapSkeleton() {
  return <div className="campus-map-section py-20 sm:py-24"><div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="campus-map-card overflow-hidden"><div className="grid h-[590px] animate-pulse place-items-center bg-slate-200"><p className="rounded-full bg-white/85 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">Loading NSS campus map…</p></div></div></div></div>
}

export function CampusMapExperience() {
  const [shouldLoadMap, setShouldLoadMap] = useState(false)
  const [lightboxImage, setLightboxImage] = useState<GalleryImage | null>(null)
  const observerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = observerRef.current
    if (window.location.hash.startsWith('#facility=')) { setShouldLoadMap(true); return }
    if (!element || !('IntersectionObserver' in window)) { setShouldLoadMap(true); return }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setShouldLoadMap(true)
      observer.disconnect()
    }, { rootMargin: '360px 0px' })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return <>
    <div ref={observerRef}>{shouldLoadMap ? <Suspense fallback={<CampusMapSkeleton />}><CampusMap /></Suspense> : <CampusMapSkeleton />}</div>
    <section className="bg-[#f8fafc] pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal animation="fade-up" className="mb-8 flex items-center justify-between">
          <div><h3 className="text-2xl font-bold text-slate-900">Campus Gallery</h3><p className="mt-1 text-sm text-slate-600">A visual tour of our instructional and student spaces.</p></div>
          <span className="hidden text-xs font-semibold text-slate-500 sm:block">Select a photo to enlarge</span>
        </ScrollReveal>
        <ScrollRevealContainer animation="fade-up" stagger={120} className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {galleryImages.map((image) => <button type="button" key={image.src} onClick={() => setLightboxImage(image)} className="group relative h-60 overflow-hidden rounded-2xl border border-slate-200 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-emerald-600">
            <img src={image.src} alt={image.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
            <span className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
            <span className="absolute bottom-4 left-4 right-4 text-white"><small className="block text-[10px] font-bold uppercase tracking-wider text-blue-200">{image.category}</small><strong className="block text-sm">{image.title}</strong></span>
            <span className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/30 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100"><Eye className="h-4 w-4" /></span>
          </button>)}
        </ScrollRevealContainer>
      </div>
    </section>
    <Dialog open={Boolean(lightboxImage)} onOpenChange={(open) => !open && setLightboxImage(null)}>{lightboxImage && <DialogContent className="max-w-4xl rounded-3xl border-slate-200 bg-white p-3 text-slate-900 shadow-2xl sm:p-5"><img src={lightboxImage.src} alt={lightboxImage.title} className="max-h-[70vh] w-full rounded-2xl bg-slate-100 object-contain" /><div className="flex items-center justify-between gap-4 p-3 pt-4"><div><small className="font-bold uppercase tracking-wider text-blue-600">{lightboxImage.category}</small><h4 className="text-lg font-bold">{lightboxImage.title}</h4></div><Button variant="outline" size="sm" onClick={() => setLightboxImage(null)}>Close</Button></div></DialogContent>}</Dialog>
  </>
}

export default CampusMapExperience
