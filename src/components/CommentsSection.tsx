import { useEffect, useState } from 'react'
import { MessageSquarePlus, CheckCircle2, User, ChevronDown, AlertCircle, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { OptimisticButton } from '@/components/ui/optimistic-button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  submitComment,
  getApprovedComments,
  type CommentContentType,
  type PublicComment,
} from '@/services/commentService'
import { sendCommentThanksEmail } from '@/lib/communityEmail'

interface Props {
  contentType: CommentContentType
  contentId: string
  label?: string
}

type FormState = 'idle' | 'submitting' | 'success' | 'error'

function formatRelativeDate(iso: string): string {
  try {
    const ms = Date.now() - new Date(iso).getTime()
    const days = Math.floor(ms / 86_400_000)
    if (days === 0) return 'Today'
    if (days === 1) return 'Yesterday'
    if (days < 30) return `${days} days ago`
    const months = Math.floor(days / 30)
    return months === 1 ? '1 month ago' : `${months} months ago`
  } catch {
    return ''
  }
}

export function CommentsSection({ contentType, contentId, label = 'Comments' }: Props) {
  const [comments, setComments] = useState<PublicComment[]>([])
  const [loadingComments, setLoadingComments] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [expanded, setExpanded] = useState(false)

  // Form state
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [comment, setComment] = useState('')
  const [formState, setFormState] = useState<FormState>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    let mounted = true
    getApprovedComments(contentType, contentId)
      .then((data) => { if (mounted) setComments(data) })
      .catch(() => {})
      .finally(() => { if (mounted) setLoadingComments(false) })
    return () => { mounted = false }
  }, [contentType, contentId])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErrorMsg('')
    if (!name.trim()) { setErrorMsg('Please enter your name.'); return }
    if (!email.trim()) { setErrorMsg('Please enter your email address so we can send your thank-you.'); return }
    if (!comment.trim() || comment.trim().length < 5) {
      setErrorMsg('Please write at least 5 characters.')
      return
    }

    setFormState('submitting')
    try {
      await submitComment({
        content_type: contentType,
        content_id: contentId,
        name: name.trim(),
        email: email.trim(),
        comment: comment.trim(),
      })
      void sendCommentThanksEmail(email.trim(), name.trim(), contentType)
      setFormState('success')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to submit. Please try again.')
      setFormState('error')
    }
  }

  const visibleComments = expanded ? comments : comments.slice(0, 3)

  return (
    <div className="mt-6 border-t border-slate-100 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <h3 className="text-sm font-bold text-slate-900">
          {label} {!loadingComments && comments.length > 0 && (
            <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
              {comments.length}
            </span>
          )}
        </h3>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
        >
          <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
          Add comment
        </button>
      </div>

      {/* Submission form */}
      {showForm && (
        <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
          {formState === 'success' ? (
            <div className="flex items-center gap-2 text-sm text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Thank you! Your comment has been posted and is now visible.
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-3">
              {errorMsg && (
                <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700" role="alert">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  {errorMsg}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor={`comment-name-${contentId}`} className="text-xs font-semibold text-slate-700">
                    Name <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    id={`comment-name-${contentId}`}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    maxLength={120}
                    className="h-8 text-xs rounded-lg border-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor={`comment-email-${contentId}`} className="text-xs font-semibold text-slate-700">
                    Email <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    id={`comment-email-${contentId}`}
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Not shown publicly"
                    maxLength={254}
                    required
                    className="h-8 text-xs rounded-lg border-slate-200"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor={`comment-text-${contentId}`} className="text-xs font-semibold text-slate-700">
                  Comment <span className="text-rose-500">*</span>
                </Label>
                <Textarea
                  id={`comment-text-${contentId}`}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Write your comment…"
                  maxLength={1000}
                  rows={3}
                  className="text-xs rounded-lg border-slate-200 resize-none"
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <p className="text-[10px] text-slate-400">Comments are published immediately and shown publicly.</p>
                <OptimisticButton
                  type="submit"
                  size="sm"
                  pending={formState === 'submitting'}
                  failed={formState === 'error'}
                  pendingLabel="Queuing…"
                  className="h-8 rounded-full bg-[#18114a] text-white text-xs px-4 hover:bg-[#281e6b]"
                >
                  <><Send className="h-3 w-3 mr-1.5" />Submit</>
                </OptimisticButton>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Comments list */}
      {loadingComments ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-12 rounded-lg bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : comments.length === 0 ? (
        <p className="text-xs text-slate-400 italic">No comments yet. Be the first to share your thoughts!</p>
      ) : (
        <div className="space-y-3">
          {visibleComments.map((c) => (
            <div key={c.id} className="rounded-lg border border-slate-100 bg-white p-4">
              <div className="flex items-center gap-2.5 mb-2">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">{c.name}</p>
                  <p className="text-[10px] text-slate-400">{formatRelativeDate(c.created_at)}</p>
                </div>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed pl-9">{c.comment}</p>
            </div>
          ))}
          {comments.length > 3 && !expanded && (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700 transition-colors"
            >
              <ChevronDown className="h-3.5 w-3.5" />
              Show {comments.length - 3} more comments
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default CommentsSection
