import { useState } from 'react'
import { X, CheckCircle2, AlertCircle, MessageSquarePlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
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
import { type TestimonialRole, submitTestimonial } from '@/services/testimonialService'
import { trackTestimonialSubmit } from '@/lib/analytics'
import { OptimisticButton } from '@/components/ui/optimistic-button'
import { sendTestimonialThanksEmail } from '@/lib/communityEmail'

interface Props {
  open: boolean
  onClose: () => void
}

type FormState = 'idle' | 'submitting' | 'success' | 'error'

const ROLES: { value: TestimonialRole; label: string }[] = [
  { value: 'student', label: 'Current Student' },
  { value: 'alumni', label: 'Alumni' },
  { value: 'parent', label: 'Parent / Guardian' },
  { value: 'teacher', label: 'Teacher / Staff' },
  { value: 'visitor', label: 'Visitor' },
  { value: 'other', label: 'Other' },
]

export function TestimonialSubmitModal({ open, onClose }: Props) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<TestimonialRole | ''>('')
  const [testimonial, setTestimonial] = useState('')
  const [achievement, setAchievement] = useState('')
  const [school, setSchool] = useState('')
  const [permission, setPermission] = useState(false)
  const [formState, setFormState] = useState<FormState>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  function reset() {
    setName('')
    setEmail('')
    setRole('')
    setTestimonial('')
    setAchievement('')
    setSchool('')
    setPermission(false)
    setFormState('idle')
    setErrorMsg('')
  }

  function handleClose() {
    reset()
    onClose()
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErrorMsg('')

    // Client-side validation (server also validates via service)
    if (!name.trim()) { setErrorMsg('Please enter your name.'); return }
    if (!email.trim()) { setErrorMsg('Please enter your email address so we can send your confirmation.'); return }
    if (!role) { setErrorMsg('Please select your role.'); return }
    if (!testimonial.trim() || testimonial.trim().length < 30) {
      setErrorMsg('Please write at least 30 characters in your testimonial.')
      return
    }
    if (!permission) {
      setErrorMsg('Please confirm you give permission to publish your testimonial.')
      return
    }

    setFormState('submitting')
    try {
      await submitTestimonial({
        name: name.trim(),
        email: email.trim(),
        role: role as TestimonialRole,
        testimonial: testimonial.trim(),
        achievement: achievement.trim() || undefined,
        school: school.trim() || undefined,
        permissionToPublish: permission,
      })
      trackTestimonialSubmit()
      // Fire thank-you email in background (silently — never blocks the UI)
      void sendTestimonialThanksEmail(email.trim(), name.trim(), role || undefined)
      setFormState('success')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Submission failed. Please try again.')
      setFormState('error')
    }
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[9000] flex items-center justify-center p-4"
      aria-modal="true"
      role="dialog"
      aria-label="Share your testimonial"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="relative z-10 w-full max-w-lg rounded-3xl border border-slate-200 bg-white shadow-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 rounded-t-3xl border-b border-slate-100 bg-white px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <MessageSquarePlus className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Share Your Story</h2>
              <p className="text-[11px] text-slate-500">Your testimonial is published automatically.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Success State */}
        {formState === 'success' ? (
          <div className="flex flex-col items-center gap-4 p-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Thank you, {name.split(' ')[0]}!</h3>
              <p className="mt-2 text-sm text-slate-600">
                Your testimonial has been published on the website and is now visible to visitors.
              </p>
            </div>
            <Button onClick={handleClose} className="mt-2 bg-[#18114a] hover:bg-[#281e6b] text-white rounded-full px-6">
              Done
            </Button>
          </div>
        ) : (
          /* Form */
          <form onSubmit={handleSubmit} noValidate className="space-y-5 p-6">
            {/* Error message */}
            {(formState === 'error' || errorMsg) && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700" role="alert">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Name */}
            <div className="space-y-1.5">
              <Label htmlFor="t-name" className="text-xs font-semibold text-slate-700">
                Your name <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="t-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Grace Mukamana"
                maxLength={120}
                required
                className="rounded-xl border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20"
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <Label htmlFor="t-email" className="text-xs font-semibold text-slate-700">
                Email address <span className="text-rose-500">*</span> <span className="text-slate-400 font-normal">(not displayed publicly)</span>
              </Label>
              <Input
                id="t-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                maxLength={254}
                required
                className="rounded-xl border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20"
              />
            </div>

            {/* Role */}
            <div className="space-y-1.5">
              <Label htmlFor="t-role" className="text-xs font-semibold text-slate-700">
                Your connection to NSS <span className="text-rose-500">*</span>
              </Label>
              <Select value={role} onValueChange={(v) => setRole(v as TestimonialRole)}>
                <SelectTrigger id="t-role" className="rounded-xl border-slate-200 focus:ring-emerald-500/20">
                  <SelectValue placeholder="Select your role…" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {ROLES.map((r) => (
                    <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Achievement / Program */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="t-achievement" className="text-xs font-semibold text-slate-700">
                  Achievement / Promo<span className="text-slate-400 font-normal">(optional)</span>
                </Label>
                <Input
                  id="t-achievement"
                  value={achievement}
                  onChange={(e) => setAchievement(e.target.value)}
                  placeholder="e.g. Class of 2024"
                  maxLength={240}
                  className="rounded-xl border-slate-200 focus:border-emerald-500"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="t-school" className="text-xs font-semibold text-slate-700">
                  Current institution <span className="text-slate-400 font-normal">(optional)</span>
                </Label>
                <Input
                  id="t-school"
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  placeholder="e.g. University of Rwanda"
                  maxLength={200}
                  className="rounded-xl border-slate-200 focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Testimonial */}
            <div className="space-y-1.5">
              <Label htmlFor="t-text" className="text-xs font-semibold text-slate-700">
                Your testimonial <span className="text-rose-500">*</span>
              </Label>
              <Textarea
                id="t-text"
                value={testimonial}
                onChange={(e) => setTestimonial(e.target.value)}
                placeholder="Share your experience at Nyagatare Secondary School…"
                maxLength={2000}
                rows={5}
                required
                className="rounded-xl border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20 resize-none"
              />
              <p className="text-right text-[10px] text-slate-400">{testimonial.length}/2000</p>
            </div>

            {/* Permission */}
            <label className="flex items-start gap-3 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 p-4 hover:border-emerald-300 transition-colors">
              <input
                type="checkbox"
                checked={permission}
                onChange={(e) => setPermission(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-emerald-600"
                aria-required="true"
              />
              <span className="text-xs text-slate-700 leading-relaxed">
                I give permission for Nyagatare Secondary School to publish my testimonial on their website.
                My email address will not be shared publicly.
              </span>
            </label>

            {/* Submit */}
            <OptimisticButton
              type="submit"
              pending={formState === 'submitting'}
              failed={formState === 'error'}
              pendingLabel="Testimonial queued…"
              className="w-full rounded-full bg-[#18114a] hover:bg-[#281e6b] text-white font-bold py-3 shadow-sm transition-all"
            >
              Submit Testimonial
            </OptimisticButton>

          </form>
        )}
      </div>
    </div>
  )
}

export default TestimonialSubmitModal
