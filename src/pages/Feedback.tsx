import { useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, MessageSquare, BookOpen, Globe, Building2, Users, GraduationCap, HelpCircle, Star } from 'lucide-react'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Seo from '@/components/Seo';
import { CommentsSection } from '@/components/CommentsSection'
import { Button } from '@/components/ui/button'
import { OptimisticButton } from '@/components/ui/optimistic-button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  submitFeedback,
  getPublicFeedback,
  type FeedbackCategory,
  type FeedbackRole,
  type FeedbackSubmitInput,
  type PublicFeedback,
} from '@/services/feedbackService'
import { trackFeedbackSubmit } from '@/lib/analytics'
import { sendFeedbackThanksEmail } from '@/lib/communityEmail'

// ─────────────────────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────────────────────

const CATEGORIES: { value: FeedbackCategory; label: string; icon: React.ElementType }[] = [
  { value: 'website', label: 'Website & Digital', icon: Globe },
  { value: 'academics', label: 'Academics', icon: BookOpen },
  { value: 'admissions', label: 'Admissions', icon: GraduationCap },
  { value: 'library', label: 'Library', icon: BookOpen },
  { value: 'campus', label: 'Campus & Facilities', icon: Building2 },
  { value: 'student_life', label: 'Student Life', icon: Users },
  { value: 'general', label: 'General', icon: Star },
  { value: 'other', label: 'Other', icon: HelpCircle },
]

const ROLES: { value: FeedbackRole; label: string }[] = [
  { value: 'student', label: 'Current Student' },
  { value: 'alumni', label: 'Alumni' },
  { value: 'parent', label: 'Parent / Guardian' },
  { value: 'teacher', label: 'Teacher / Staff' },
  { value: 'visitor', label: 'Visitor' },
  { value: 'other', label: 'Other' },
]

const CATEGORY_LABELS: Record<FeedbackCategory, string> = {
  website: 'Website & Digital',
  academics: 'Academics',
  admissions: 'Admissions',
  library: 'Library',
  campus: 'Campus',
  student_life: 'Student Life',
  general: 'General',
  other: 'Other',
}

// ─────────────────────────────────────────────────────────────────────────────
// Public feedback card
// ─────────────────────────────────────────────────────────────────────────────
function FeedbackCard({ item }: { item: PublicFeedback }) {
  const [showComments, setShowComments] = useState(false)
  const CategoryIcon = CATEGORIES.find((c) => c.value === item.category)?.icon ?? MessageSquare

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start gap-3 mb-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          <CategoryIcon className="h-4 w-4" aria-hidden="true" />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            {CATEGORY_LABELS[item.category]}
          </p>
          <p className="font-bold text-slate-900 text-sm mt-0.5">{item.name}</p>
          {item.role && (
            <p className="text-[11px] text-slate-400">{ROLES.find((r) => r.value === item.role)?.label ?? item.role}</p>
          )}
        </div>
      </div>
      <p className="text-slate-700 text-sm leading-relaxed">{item.feedback}</p>

      <button
        type="button"
        onClick={() => setShowComments((v) => !v)}
        className="mt-4 text-xs font-semibold text-slate-400 hover:text-emerald-700 transition-colors"
      >
        {showComments ? 'Hide comments' : 'View / add comments'}
      </button>

      {showComments && (
        <CommentsSection contentType="feedback" contentId={item.id} />
      )}
    </article>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Submission form
// ─────────────────────────────────────────────────────────────────────────────
type FormState = 'idle' | 'submitting' | 'success' | 'error'

function FeedbackForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<FeedbackRole | ''>('')
  const [feedback, setFeedback] = useState('')
  const [category, setCategory] = useState<FeedbackCategory | ''>('')
  const [formState, setFormState] = useState<FormState>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErrorMsg('')
    if (!name.trim()) { setErrorMsg('Please enter your name.'); return }
    if (!email.trim()) { setErrorMsg('Please enter your email address so we can send your confirmation.'); return }
    if (!category) { setErrorMsg('Please select a category.'); return }
    if (!feedback.trim() || feedback.trim().length < 10) {
      setErrorMsg('Please write at least 10 characters.')
      return
    }

    setFormState('submitting')
    try {
      const payload: FeedbackSubmitInput = {
        name: name.trim(),
        email: email.trim(),
        role: role as FeedbackRole || undefined,
        feedback: feedback.trim(),
        category: category as FeedbackCategory,
      }
      await submitFeedback(payload)
      trackFeedbackSubmit(category)
      // Fire thank-you email in background — silently, never blocks the UI
      void sendFeedbackThanksEmail(email.trim(), name.trim(), category || undefined)
      setFormState('success')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Submission failed. Please try again.')
      setFormState('error')
    }
  }

  if (formState === 'success') {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
        <CheckCircle2 className="h-10 w-10 text-emerald-600" />
        <div>
          <h3 className="font-bold text-slate-900">Feedback published!</h3>
          <p className="mt-1.5 text-sm text-slate-600">
            Thank you, {name.split(' ')[0]}. Your feedback is now public on the NSS website.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setName(''); setEmail(''); setRole(''); setFeedback(''); setCategory(''); setFormState('idle'); setErrorMsg('')
          }}
          className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 underline underline-offset-2"
        >
          Submit another
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {(formState === 'error' || errorMsg) && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700" role="alert">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="fb-name" className="text-xs font-semibold text-slate-700">
            Name <span className="text-rose-500">*</span>
          </Label>
          <Input id="fb-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" maxLength={120} className="rounded-xl" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="fb-email" className="text-xs font-semibold text-slate-700">
            Email <span className="text-rose-500">*</span>
          </Label>
          <Input id="fb-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Not displayed publicly" maxLength={254} required className="rounded-xl" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="fb-role" className="text-xs font-semibold text-slate-700">Your role</Label>
          <Select value={role} onValueChange={(v) => setRole(v as FeedbackRole)}>
            <SelectTrigger id="fb-role" className="rounded-xl">
              <SelectValue placeholder="Select…" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              {ROLES.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="fb-category" className="text-xs font-semibold text-slate-700">
            Category <span className="text-rose-500">*</span>
          </Label>
          <Select value={category} onValueChange={(v) => setCategory(v as FeedbackCategory)}>
            <SelectTrigger id="fb-category" className="rounded-xl">
              <SelectValue placeholder="Select category…" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              {CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="fb-text" className="text-xs font-semibold text-slate-700">
          Your feedback <span className="text-rose-500">*</span>
        </Label>
        <Textarea
          id="fb-text"
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Share your thoughts, suggestions, or concerns…"
          maxLength={2000}
          rows={5}
          className="rounded-xl resize-none"
        />
        <p className="text-right text-[10px] text-slate-400">{feedback.length}/2000</p>
      </div>

      <OptimisticButton
        type="submit"
        pending={formState === 'submitting'}
        failed={formState === 'error'}
        pendingLabel="Feedback queued…"
        className="w-full rounded-full bg-[#18114a] hover:bg-[#281e6b] text-white font-bold py-3"
      >
        Send Feedback
      </OptimisticButton>
    </form>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────
export default function FeedbackPage() {
  const [publicFeedback, setPublicFeedback] = useState<PublicFeedback[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getPublicFeedback(200)
      .then(setPublicFeedback)
      .catch(() => setPublicFeedback([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <Seo
        title="Feedback — Nyagatare Secondary School"
        description="Share your feedback, suggestions, or concerns with the NSS team. We read every submission."
        path="/feedback"
        robots="noindex,nofollow"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: 'Nyagatare Secondary School Feedback',
          url: 'https://nyagatare-secondary-school.vercel.app/feedback',
          isPartOf: {
            '@type': 'WebSite',
            name: 'Nyagatare Secondary School',
            url: 'https://nyagatare-secondary-school.vercel.app/',
          },
        }}
      />
      <Header variant="default" />
      <main className="min-h-screen bg-[#f8fafc]">
        {/* Hero */}
        <section className="border-b border-slate-200/70 bg-white pt-28 pb-14 px-4">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-200 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-blue-700 mb-5">
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              Share Your Thoughts
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900">
              Your feedback <span className="text-emerald-600">matters</span>
            </h1>
            <p className="mt-4 text-lg text-slate-600 leading-relaxed">
              Help us improve. Share suggestions, report issues, or let us know what we're doing well.
              Every submission is read by the school team.
            </p>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_400px] gap-10 items-start">
          {/* Left: public feedback */}
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-6">Community Responses</h2>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-32 rounded-2xl bg-slate-200 animate-pulse" />
                ))}
              </div>
            ) : publicFeedback.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-12 text-center rounded-2xl border border-dashed border-slate-200 bg-white">
                <MessageSquare className="h-8 w-8 text-slate-300" />
                <p className="text-sm text-slate-500">No public feedback yet. Be the first to share!</p>
              </div>
            ) : (
              <div className="space-y-5">
                {publicFeedback.map((f) => (
                  <FeedbackCard key={f.id} item={f} />
                ))}
              </div>
            )}
          </div>

          {/* Right: form */}
          <div className="lg:sticky lg:top-24">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-1">Send Feedback</h2>
              <p className="text-sm text-slate-500 mb-6">Your feedback is published immediately and visible on the website.</p>
              <FeedbackForm />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
