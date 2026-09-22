import { useEffect, useState } from 'react'
import { Quote, Sparkles, MessageSquarePlus, ChevronRight, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ScrollReveal, ScrollRevealContainer } from './ScrollReveal'
import { TestimonialSubmitModal } from './TestimonialSubmitModal'
import { getPublishedTestimonials, type PublicTestimonial } from '@/services/testimonialService'
import { trackButtonClick } from '@/lib/analytics'

// ─────────────────────────────────────────────────────────────────────────────
// Role label map
// ─────────────────────────────────────────────────────────────────────────────
const ROLE_LABELS: Record<string, string> = {
  student: 'Current Student',
  alumni:  'Alumnus / Alumna',
  parent:  'Parent',
  teacher: 'Teacher',
  visitor: 'Visitor',
  other:   'NSS Community',
}

// ─────────────────────────────────────────────────────────────────────────────
// Individual testimonial card
// ─────────────────────────────────────────────────────────────────────────────
function TestimonialCard({ item }: { item: PublicTestimonial }) {
  const initials = item.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-7 shadow-sm transition-all duration-300 hover:border-emerald-200/80 hover:shadow-md hover:-translate-y-1 ring-1 ring-slate-900/5">
      {/* Quote mark */}
      <div className="mb-5 flex items-start justify-between">
        <Quote className="h-7 w-7 text-emerald-500/25" aria-hidden="true" />
      </div>

      {/* Testimonial text */}
      <blockquote className="flex-1 text-slate-700 text-sm sm:text-[15px] leading-relaxed mb-7 italic">
        "{item.testimonial}"
      </blockquote>

      {/* Author */}
      <footer className="flex items-center gap-3 border-t border-slate-100 pt-5">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            className="h-11 w-11 rounded-full object-cover border border-slate-200 shrink-0"
            loading="lazy"
          />
        ) : (
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#18114a] text-white font-bold text-sm shadow-xs"
            aria-hidden="true"
          >
            {initials}
          </div>
        )}
        <div>
          <p className="font-bold text-slate-900 text-sm">{item.name}</p>
          {item.role && (
            <p className="text-[11px] text-slate-500">{ROLE_LABELS[item.role] ?? item.role}</p>
          )}
          {item.achievement && (
            <p className="text-[11px] font-bold text-emerald-700 mt-0.5">{item.achievement}</p>
          )}
        </div>
      </footer>
    </article>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Skeleton card
// ─────────────────────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-7 animate-pulse">
      <div className="h-4 w-4 bg-slate-200 rounded mb-6" />
      <div className="space-y-2 mb-7">
        <div className="h-3 bg-slate-200 rounded w-full" />
        <div className="h-3 bg-slate-200 rounded w-5/6" />
        <div className="h-3 bg-slate-200 rounded w-4/6" />
      </div>
      <div className="border-t border-slate-100 pt-5 flex items-center gap-3">
        <div className="h-11 w-11 rounded-full bg-slate-200 shrink-0" />
        <div className="space-y-1.5 flex-1">
          <div className="h-3 bg-slate-200 rounded w-1/3" />
          <div className="h-2.5 bg-slate-200 rounded w-1/4" />
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Empty state — shown when Firestore has no approved testimonials yet
// ─────────────────────────────────────────────────────────────────────────────
function EmptyState({ onShare }: { onShare: () => void }) {
  return (
    <div className="text-center py-16 px-4">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 border border-emerald-200 mx-auto mb-5">
        <Users className="h-8 w-8 text-emerald-500" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-bold text-slate-900 mb-2">Be the first to share your story</h3>
      <p className="text-slate-600 text-sm max-w-md mx-auto mb-6">
        No testimonials have been published yet. If you studied, taught, or are associated with NSS, we'd love to hear about your experience.
      </p>
      <button
        type="button"
        onClick={onShare}
        className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition-colors shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600"
      >
        <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
        Share Your Story
      </button>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Main section
// ─────────────────────────────────────────────────────────────────────────────
export function Testimonials() {
  const [modalOpen, setModalOpen] = useState(false)
  const [testimonials, setTestimonials] = useState<PublicTestimonial[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    getPublishedTestimonials(6)
      .then((data) => {
        if (mounted) setTestimonials(data)
      })
      .catch((error) => {
        console.error('Failed to fetch homepage testimonials:', error)
        if (mounted) setTestimonials([])
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => { mounted = false }
  }, [])

  const openModal = () => {
    trackButtonClick('share_your_story', 'testimonials_section')
    setModalOpen(true)
  }

  return (
    <section id="testimonials" className="py-24 bg-[#f8fafc] border-b border-slate-200/60 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <ScrollReveal animation="fade-up" className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-emerald-700 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
            Student &amp; Alumni Voices
          </div>
          <h2 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900">
            Shaping <span className="text-emerald-600">capable minds</span> &amp;{' '}
            <span className="text-amber-500">future leaders</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            Hear how Nyagatare Secondary School transforms curious students into disciplined scholars and ambitious innovators.
          </p>
        </ScrollReveal>

        {/* Cards — loading / data / empty */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12" aria-busy="true" aria-label="Loading testimonials">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : testimonials.length > 0 ? (
          <ScrollRevealContainer animation="fade-up" stagger={140} className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {testimonials.slice(0, 3).map((item) => (
              <TestimonialCard key={item.id} item={item} />
            ))}
          </ScrollRevealContainer>
        ) : (
          <EmptyState onShare={openModal} />
        )}

        {/* CTA Row — only shown when there is data */}
        {!loading && testimonials.length > 0 && (
          <ScrollReveal animation="fade-up" delay={200} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={openModal}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-5 py-2.5 text-sm font-bold text-emerald-700 transition-all hover:bg-emerald-100 hover:border-emerald-400 hover:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
              Share Your Story
            </button>
            <Link
              to="/testimonials"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-emerald-700 transition-colors"
            >
              View all testimonials
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </ScrollReveal>
        )}
      </div>

      {/* Submission modal */}
      <TestimonialSubmitModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </section>
  )
}

export default Testimonials
