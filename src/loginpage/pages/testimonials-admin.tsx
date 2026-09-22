import { useEffect, useState, useMemo } from 'react'
import {
  CheckCircle2,
  XCircle,
  EyeOff,
  Trash2,
  Clock,
  Search,
  ChevronDown,
  ChevronUp,
  Pencil,
  MessageSquare,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { useAuth } from '@/contexts/AuthContext'
import { Card } from '../components/Card'
import {
  getAllTestimonialsAdmin,
  updateTestimonialStatus,
  deleteTestimonial,
  editTestimonialText,
  seedInitialTestimonials,
  type Testimonial,
  type TestimonialStatus,
} from '@/services/testimonialService'
import {
  getAllCommentsAdmin,
  updateCommentStatus,
  deleteComment,
  type Comment,
  type CommentStatus,
} from '@/services/commentService'

// ─────────────────────────────────────────────────────────────────────────────
// Status badge helper
// ─────────────────────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: TestimonialStatus | CommentStatus }) {
  const map: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-800 border-amber-300',
    approved: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    rejected: 'bg-rose-100 text-rose-800 border-rose-300',
    hidden: 'bg-slate-100 text-slate-700 border-slate-300',
    reviewed: 'bg-blue-100 text-blue-800 border-blue-300',
    resolved: 'bg-purple-100 text-purple-800 border-purple-300',
  }
  return (
    <Badge className={`border text-[10px] font-bold uppercase tracking-wide ${map[status] ?? ''}`}>
      {status}
    </Badge>
  )
}

function formatDate(iso?: string) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

// ─────────────────────────────────────────────────────────────────────────────
// Testimonial row
// ─────────────────────────────────────────────────────────────────────────────
function TestimonialRow({
  item,
  adminName,
  comments,
  onStatusChange,
  onDelete,
}: {
  item: Testimonial
  adminName: string
  comments: Comment[]
  onStatusChange: (id: string, status: TestimonialStatus) => void
  onDelete: (id: string) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editText, setEditText] = useState(item.testimonial)
  const [editAchievement, setEditAchievement] = useState(item.achievement ?? '')
  const [saving, setSaving] = useState(false)
  const itemComments = comments.filter((c) => c.content_id === item.id)

  async function handleEdit() {
    setSaving(true)
    try {
      await editTestimonialText(item.id, editText, editAchievement || undefined)
      toast.success('Testimonial updated.')
      setEditing(false)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Update failed.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      {/* Header row */}
      <div className="flex items-start gap-4 p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#18114a] text-white font-bold text-sm">
          {item.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-slate-900 text-sm">{item.name}</span>
            <StatusBadge status={item.status} />
            <span className="text-xs text-slate-400">{item.role}</span>
          </div>
          {item.achievement && <p className="text-xs text-emerald-700 font-semibold mt-0.5">{item.achievement}</p>}
          <p className="text-xs text-slate-400 mt-0.5">Submitted {formatDate(item.created_at)}</p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {itemComments.length > 0 && (
            <span className="flex items-center gap-1 text-xs text-slate-500">
              <MessageSquare className="h-3.5 w-3.5" />
              {itemComments.length}
            </span>
          )}
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-label={expanded ? 'Collapse' : 'Expand'}
            className="ml-2 flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-100"
          >
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-slate-100 p-4 space-y-4">
          {/* Testimonial text */}
          {editing ? (
            <div className="space-y-3">
              <Textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                rows={4}
                maxLength={2000}
                className="text-sm rounded-xl resize-none"
              />
              <Input
                value={editAchievement}
                onChange={(e) => setEditAchievement(e.target.value)}
                placeholder="Achievement / role description"
                maxLength={240}
                className="rounded-xl text-sm"
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleEdit} disabled={saving} className="rounded-full bg-[#18114a] text-white text-xs">
                  {saving ? 'Saving…' : 'Save'}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setEditing(false)} className="rounded-full text-xs">Cancel</Button>
              </div>
            </div>
          ) : (
            <blockquote className="text-sm text-slate-700 italic leading-relaxed border-l-2 border-emerald-300 pl-4">
              "{item.testimonial}"
            </blockquote>
          )}

          {/* School / email info (admin only) */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            {item.email && (
              <div><span className="text-slate-400">Email: </span><span className="text-slate-700">{item.email}</span></div>
            )}
            {item.school && (
              <div><span className="text-slate-400">School: </span><span className="text-slate-700">{item.school}</span></div>
            )}
            {item.program && (
              <div><span className="text-slate-400">Program: </span><span className="text-slate-700">{item.program}</span></div>
            )}
            <div><span className="text-slate-400">Permission: </span><span className={item.permissionToPublish ? 'text-emerald-700 font-bold' : 'text-rose-600 font-bold'}>{item.permissionToPublish ? 'Yes' : 'No'}</span></div>
            {item.approved_at && (
              <div><span className="text-slate-400">Approved: </span><span className="text-slate-700">{formatDate(item.approved_at)}</span></div>
            )}
          </div>

          {/* Action bar */}
          <div className="flex flex-wrap gap-2 pt-1">
            {item.status !== 'approved' && (
              <Button size="sm" onClick={() => onStatusChange(item.id, 'approved')} className="h-8 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" /> Approve
              </Button>
            )}
            {item.status !== 'rejected' && (
              <Button size="sm" variant="outline" onClick={() => onStatusChange(item.id, 'rejected')} className="h-8 rounded-full text-xs gap-1.5 border-rose-300 text-rose-700 hover:bg-rose-50">
                <XCircle className="h-3.5 w-3.5" /> Reject
              </Button>
            )}
            {item.status !== 'hidden' && (
              <Button size="sm" variant="outline" onClick={() => onStatusChange(item.id, 'hidden')} className="h-8 rounded-full text-xs gap-1.5 text-slate-600 hover:bg-slate-100">
                <EyeOff className="h-3.5 w-3.5" /> Hide
              </Button>
            )}
            <Button size="sm" variant="outline" onClick={() => setEditing(true)} className="h-8 rounded-full text-xs gap-1.5 text-blue-700 border-blue-200 hover:bg-blue-50">
              <Pencil className="h-3.5 w-3.5" /> Edit
            </Button>
            <Button size="sm" variant="outline" onClick={() => onDelete(item.id)} className="h-8 rounded-full text-xs gap-1.5 text-rose-700 border-rose-200 hover:bg-rose-50">
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </Button>
          </div>

          {/* Comments sub-panel */}
          {itemComments.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Comments ({itemComments.length})</p>
              {itemComments.map((c) => (
                <CommentAdminRow key={c.id} comment={c} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Comment admin row
// ─────────────────────────────────────────────────────────────────────────────
function CommentAdminRow({ comment }: { comment: Comment }) {
  const [updating, setUpdating] = useState(false)

  async function setStatus(status: CommentStatus) {
    setUpdating(true)
    try {
      await updateCommentStatus(comment.id, status)
      toast.success(`Comment ${status}.`)
    } catch {
      toast.error('Action failed.')
    } finally {
      setUpdating(false)
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this comment permanently?')) return
    try {
      await deleteComment(comment.id)
      toast.success('Comment deleted.')
    } catch {
      toast.error('Delete failed.')
    }
  }

  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-xs font-bold text-slate-800">{comment.name}</span>
          {comment.email && <span className="ml-2 text-[10px] text-slate-400">{comment.email}</span>}
        </div>
        <StatusBadge status={comment.status} />
      </div>
      <p className="text-xs text-slate-700">{comment.comment}</p>
      <div className="flex gap-1.5 flex-wrap">
        {comment.status !== 'approved' && (
          <Button size="sm" disabled={updating} onClick={() => setStatus('approved')} className="h-6 rounded-full text-[10px] bg-emerald-600 text-white px-2.5">Approve</Button>
        )}
        {comment.status !== 'hidden' && (
          <Button size="sm" variant="outline" disabled={updating} onClick={() => setStatus('hidden')} className="h-6 rounded-full text-[10px] px-2.5">Hide</Button>
        )}
        <Button size="sm" variant="outline" disabled={updating} onClick={handleDelete} className="h-6 rounded-full text-[10px] px-2.5 text-rose-700 border-rose-200">Delete</Button>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Main page
// ─────────────────────────────────────────────────────────────────────────────
export default function TestimonialsAdminPage() {
  const { accessProfile } = useAuth()
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<TestimonialStatus | 'all'>('all')
  const [search, setSearch] = useState('')
  const [seeding, setSeeding] = useState(false)

  async function handleSeed() {
    if (!window.confirm('This will push the 3 original hardcoded testimonials to Firestore as approved entries. Continue?')) return
    setSeeding(true)
    try {
      const result = await seedInitialTestimonials()
      if (result.seeded === 0) {
        toast.info(`All seed entries already exist (${result.skipped} skipped).`)
      } else {
        toast.success(`Seeded ${result.seeded} testimonial(s). ${result.skipped} already existed.`)
        void loadData()
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Seed failed.')
    } finally {
      setSeeding(false)
    }
  }

  async function loadData() {
    setLoading(true)
    try {
      const [t, c] = await Promise.all([
        getAllTestimonialsAdmin(),
        getAllCommentsAdmin('testimonial'),
      ])
      setTestimonials(t)
      setComments(c)
    } catch {
      toast.error('Failed to load testimonials.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void loadData() }, [])

  async function handleStatusChange(id: string, status: TestimonialStatus) {
    try {
      await updateTestimonialStatus(id, status, accessProfile.fullName || accessProfile.displayName)
      setTestimonials((prev) => prev.map((t) => t.id === id ? { ...t, status } : t))
      toast.success(`Testimonial ${status}.`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Action failed.')
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this testimonial permanently? This cannot be undone.')) return
    try {
      await deleteTestimonial(id)
      setTestimonials((prev) => prev.filter((t) => t.id !== id))
      toast.success('Testimonial deleted.')
    } catch {
      toast.error('Delete failed.')
    }
  }

  const filtered = useMemo(() => {
    let list = statusFilter === 'all' ? testimonials : testimonials.filter((t) => t.status === statusFilter)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter((t) => t.name.toLowerCase().includes(q) || t.testimonial.toLowerCase().includes(q))
    }
    return list
  }, [testimonials, statusFilter, search])

  const counts = useMemo(() => ({
    all: testimonials.length,
    pending: testimonials.filter((t) => t.status === 'pending').length,
    approved: testimonials.filter((t) => t.status === 'approved').length,
    rejected: testimonials.filter((t) => t.status === 'rejected').length,
    hidden: testimonials.filter((t) => t.status === 'hidden').length,
  }), [testimonials])

  const STATUS_TABS: { value: TestimonialStatus | 'all'; label: string }[] = [
    { value: 'all', label: `All (${counts.all})` },
    { value: 'pending', label: `Pending (${counts.pending})` },
    { value: 'approved', label: `Approved (${counts.approved})` },
    { value: 'rejected', label: `Rejected (${counts.rejected})` },
    { value: 'hidden', label: `Hidden (${counts.hidden})` },
  ]

  return (
    <div className="space-y-6">
      <Card
        title="Testimonials Moderation"
        description="Review, approve, reject, or hide community testimonials before they appear on the public website."
      >
        {/* Seed initial data — one-time action */}
        <div className="flex items-center justify-between mb-4 p-3 rounded-2xl border border-dashed border-amber-300 bg-amber-50/60">
          <div>
            <p className="text-xs font-bold text-amber-800">Seed Initial Testimonials</p>
            <p className="text-[11px] text-amber-700 mt-0.5">
              Push the 3 original hardcoded testimonials to Firestore as approved entries. Idempotent — safe to run multiple times.
            </p>
          </div>
          <Button
            size="sm"
            disabled={seeding}
            onClick={handleSeed}
            className="shrink-0 ml-4 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-4"
          >
            {seeding ? 'Seeding…' : 'Seed Data'}
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Total', value: counts.all, color: 'text-slate-700' },
            { label: 'Pending', value: counts.pending, color: 'text-amber-700' },
            { label: 'Approved', value: counts.approved, color: 'text-emerald-700' },
            { label: 'Comments', value: comments.length, color: 'text-blue-700' },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-slate-200 bg-white p-4 text-center">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-slate-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or content…"
              className="pl-9 rounded-full text-sm"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold border transition-all ${
                  statusFilter === tab.value
                    ? 'bg-[#18114a] border-[#18114a] text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-16 rounded-2xl bg-slate-100 animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex items-center justify-center py-12 text-sm text-slate-500">
            {search ? 'No testimonials match your search.' : 'No testimonials in this category.'}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((t) => (
              <TestimonialRow
                key={t.id}
                item={t}
                adminName={accessProfile.fullName || accessProfile.displayName}
                comments={comments}
                onStatusChange={handleStatusChange}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </Card>

      {/* Pending comments needing review */}
      {comments.filter((c) => c.status === 'pending').length > 0 && (
        <Card
          title="Pending Comments"
          description="Comments awaiting moderation. These will not appear publicly until approved."
        >
          <div className="space-y-3">
            {comments
              .filter((c) => c.status === 'pending')
              .map((c) => <CommentAdminRow key={c.id} comment={c} />)}
          </div>
        </Card>
      )}
    </div>
  )
}
