import { useEffect, useState } from 'react'
import { Quote, Sparkles, MessageSquarePlus, Filter, User } from 'lucide-react'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Seo from '@/components/Seo'
import { TestimonialSubmitModal } from '@/components/TestimonialSubmitModal'
import { CommentsSection } from '@/components/CommentsSection'
import { getPublishedTestimonials, type PublicTestimonial, type TestimonialRole } from '@/services/testimonialService'
import { trackButtonClick } from '@/lib/analytics'

const ROLE_LABELS: Record<TestimonialRole, string> = {
  student: 'Current Student',
  alumni: 'Alumni',
  parent: 'Parent',
  teacher: 'Teacher',
  visitor: 'Visitor',
  other: 'Community',
}

const FILTER_OPTIONS: { value: TestimonialRole | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'alumni', label: 'Alumni' },
  { value: 'student', label: 'Students' },
  { value: 'parent', label: 'Parents' },
  { value: 'teacher', label: 'Teachers' },
  { value: 'visitor', label: 'Visitors' },
]

function TestimonialCard({ item }: { item: PublicTestimonial }) {
  const [showComments, setShowComments] = useState(false)

  const initials = item.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-all duration-300 hover:shadow-md">
      <Quote className="h-6 w-6 text-emerald-500/25 mb-4" aria-hidden="true" />

      <blockquote className="text-slate-700 text-[15px] leading-relaxed italic mb-7">
        "{item.testimonial}"
      </blockquote>

      <footer className="flex items-center gap-3 border-t border-slate-100 pt-5 mb-4">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            className="h-11 w-11 rounded-full object-cover border border-slate-200 shrink-0"
            loading="lazy"
          />
        ) : (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#18114a] text-white font-bold text-sm" aria-hidden="true">
            {initials}
          </div>
        )}
        <div>
          <p className="font-bold text-slate-900 text-sm">{item.name}</p>
          <p className="text-[11px] text-slate-500">{ROLE_LABELS[item.role] ?? item.role}</p>
          {item.achievement && (
            <p className="text-[11px] font-bold text-emerald-700 mt-0.5">{item.achievement}</p>
          )}
          {item.school && (
            <p className="text-[10px] text-slate-400 mt-0.5">{item.school}</p>
          )}
        </div>
      </footer>

      {/* Comments toggle */}
      <button
        type="button"
        onClick={() => setShowComments((v) => !v)}
        className="text-xs font-semibold text-slate-400 hover:text-emerald-700 transition-colors"
      >
        {showComments ? 'Hide comments' : 'View / add comments'}
      </button>

      {showComments && (
        <CommentsSection contentType="testimonial" contentId={item.id} />
      )}
    </article>
  )
}

export default function TestimonialsPage() {
  const [testimonials, setTestimonials] = useState<PublicTestimonial[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<TestimonialRole | 'all'>('all')
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    getPublishedTestimonials(50)
      .then(setTestimonials)
      .catch((error) => {
        console.error('Failed to fetch testimonials page data:', error)
        setTestimonials([])
      })
      .finally(() => setLoading(false))
  }, [])

  const filtered = filter === 'all'
    ? testimonials
    : testimonials.filter((t) => t.role === filter)

  return (
    <>
      <Seo
        title="Testimonials — Nyagatare Secondary School"
        description="Read stories from students, alumni, parents, and teachers about their experiences at Nyagatare Secondary School."
        path="/testimonials"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Nyagatare Secondary School Testimonials',
          url: 'https://nyagatare-secondary-school.vercel.app/testimonials',
          isPartOf: {
            '@type': 'WebSite',
            name: 'Nyagatare Secondary School',
            url: 'https://nyagatare-secondary-school.vercel.app/',
          },
          breadcrumb: {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://nyagatare-secondary-school.vercel.app/' },
              { '@type': 'ListItem', position: 2, name: 'Testimonials', item: 'https://nyagatare-secondary-school.vercel.app/testimonials' },
            ],
          },
        }}
      />
      <Header variant="default" />
      <main className="min-h-screen bg-[#f8fafc]">
        {/* Page header */}
        <section className="border-b border-slate-200/70 bg-white pt-28 pb-14 px-4">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-emerald-700 mb-5">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
              Student &amp; Alumni Voices
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
              What people say about{' '}
              <span className="text-emerald-600">NSS</span>
            </h1>
            <p className="mt-4 text-lg text-slate-600 leading-relaxed">
              Honest experiences from our community of students, alumni, parents, and educators.
            </p>
            <button
              type="button"
              onClick={() => {
                trackButtonClick('share_your_story', 'testimonials_page')
                setModalOpen(true)
              }}
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#18114a] px-6 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#281e6b] hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#18114a]"
            >
              <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
              Share Your Story
            </button>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Filters */}
          <div className="flex items-center gap-3 flex-wrap mb-10" role="group" aria-label="Filter testimonials by role">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              Filter:
            </span>
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFilter(opt.value)}
                aria-pressed={filter === opt.value}
                className={`rounded-full px-4 py-1.5 text-xs font-bold border transition-all ${
                  filter === opt.value
                    ? 'bg-[#18114a] border-[#18114a] text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-emerald-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Cards */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-56 rounded-2xl bg-slate-200 animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-4 py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                <User className="h-8 w-8 text-slate-400" />
              </div>
              <p className="text-slate-600 font-medium">
                {testimonials.length === 0
                  ? 'No testimonials have been published yet. Be the first!'
                  : `No ${ROLE_LABELS[filter as TestimonialRole] ?? filter} testimonials yet.`}
              </p>
              <button
                type="button"
                onClick={() => { setModalOpen(true) }}
                className="rounded-full border border-emerald-300 bg-emerald-50 px-5 py-2.5 text-sm font-bold text-emerald-700 hover:bg-emerald-100"
              >
                Share Your Story
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filtered.map((t) => (
                <TestimonialCard key={t.id} item={t} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
      <TestimonialSubmitModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  )
}

