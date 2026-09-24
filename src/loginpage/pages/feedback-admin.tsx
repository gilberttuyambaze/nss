import { useEffect, useState, useMemo } from 'react'
import {
  CheckCircle2,
  XCircle,
  EyeOff,
  Eye,
  Trash2,
  Search,
  ChevronDown,
  ChevronUp,
  MessageSquare,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { useAuth } from '@/contexts/AuthContext'
import { Card } from '../components/Card'
import {
  getAllFeedbackAdmin,
  updateFeedbackStatus,
  setFeedbackPublic,
  restoreFeedback,
  deleteFeedback,
  type Feedback,
  type FeedbackStatus,
  type FeedbackCategory,
} from '@/services/feedbackService'
import {
  getAllCommentsAdmin,
  updateCommentStatus,
  deleteComment,
  type Comment,
  type CommentStatus,
} from '@/services/commentService'

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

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

function StatusBadge({ status }: { status: FeedbackStatus | CommentStatus }) {
  const map: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-800 border-amber-300',
    reviewed: 'bg-blue-100 text-blue-800 border-blue-300',
    resolved: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    hidden: 'bg-slate-100 text-slate-700 border-slate-300',
    approved: 'bg-emerald-100 text-emerald-800 border-emerald-300',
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
// Comment row
// ─────────────────────────────────────────────────────────────────────────────
function CommentAdminRow({ comment }: { comment: Comment }) {
  const [updating, setUpdating] = useState(false)

  async function setStatus(status: CommentStatus) {
    setUpdating(true)
    try {
      await updateCommentStatus(comment.id, status)
      toast.success(`Comment ${status}.`)
    } catch { toast.error('Action failed.') }
    finally { setUpdating(false) }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this comment permanently?')) return
    try { await deleteComment(comment.id); toast.success('Comment deleted.') }
    catch { toast.error('Delete failed.') }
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
          <Button size="sm" disabled={updating} onClick={() => setStatus('approved')} className="h-6 rounded-full text-[10px] bg-emerald-600 text-white px-2.5">Publish</Button>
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
// Feedback row
// ─────────────────────────────────────────────────────────────────────────────
function FeedbackRow({
  item,
  adminName,
  comments,
  onStatusChange,
  onTogglePublic,
  onRestore,
  onDelete,
}: {
  item: Feedback
  adminName: string
  comments: Comment[]
  onStatusChange: (id: string, status: FeedbackStatus) => void
  onTogglePublic: (id: string, isPublic: boolean) => void
  onRestore: (id: string) => void
  onDelete: (id: string) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const itemComments = comments.filter((c) => c.content_id === item.id)

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex items-start gap-4 p-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 text-xs font-bold">
          {item.name.slice(0, 2).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-slate-900 text-sm">{item.name}</span>
            <StatusBadge status={item.status} />
            <Badge className="border border-slate-200 bg-slate-50 text-slate-600 text-[10px]">
              {CATEGORY_LABELS[item.category]}
            </Badge>
            {item.is_public && (
              <Badge className="border border-emerald-300 bg-emerald-50 text-emerald-700 text-[10px]">Public</Badge>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{formatDate(item.created_at)} · {item.role ?? 'unknown role'}</p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {itemComments.length > 0 && (
            <span className="flex items-center gap-1 text-xs text-slate-500">
              <MessageSquare className="h-3.5 w-3.5" /> {itemComments.length}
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
          <p className="text-sm text-slate-700 leading-relaxed">{item.feedback}</p>

          {/* Admin-only fields */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            {item.email && <div><span className="text-slate-400">Email: </span><span className="text-slate-700">{item.email}</span></div>}
            {item.reviewed_at && <div><span className="text-slate-400">Reviewed: </span><span className="text-slate-700">{formatDate(item.reviewed_at)}</span></div>}
          </div>

          {/* Action bar */}
          <div className="flex flex-wrap gap-2 pt-1">
            {item.status !== 'hidden' && item.status !== 'reviewed' && (
              <Button size="sm" variant="outline" onClick={() => onStatusChange(item.id, 'reviewed')} className="h-8 rounded-full text-xs gap-1.5 text-blue-700 border-blue-200 hover:bg-blue-50">
                <CheckCircle2 className="h-3.5 w-3.5" /> Mark Reviewed
              </Button>
            )}
            {item.status !== 'hidden' && item.status !== 'resolved' && (
              <Button size="sm" onClick={() => onStatusChange(item.id, 'resolved')} className="h-8 rounded-full text-xs gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white">
                <CheckCircle2 className="h-3.5 w-3.5" /> Resolve
              </Button>
            )}
            {item.status !== 'hidden' && (
              <Button size="sm" variant="outline" onClick={() => onStatusChange(item.id, 'hidden')} className="h-8 rounded-full text-xs gap-1.5 text-slate-600">
                <EyeOff className="h-3.5 w-3.5" /> Hide
              </Button>
            )}
            {item.status === 'hidden' ? (
              <Button size="sm" onClick={() => onRestore(item.id)} className="h-8 rounded-full text-xs gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white">
                <Eye className="h-3.5 w-3.5" /> Unhide and Publish
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onTogglePublic(item.id, !item.is_public)}
                className={`h-8 rounded-full text-xs gap-1.5 ${item.is_public ? 'text-amber-700 border-amber-200 hover:bg-amber-50' : 'text-emerald-700 border-emerald-200 hover:bg-emerald-50'}`}
              >
                {item.is_public ? <><EyeOff className="h-3.5 w-3.5" /> Make Private</> : <><Eye className="h-3.5 w-3.5" /> Make Public</>}
              </Button>
            )}
            <Button size="sm" variant="outline" onClick={() => onDelete(item.id)} className="h-8 rounded-full text-xs gap-1.5 text-rose-700 border-rose-200 hover:bg-rose-50">
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </Button>
          </div>

          {/* Comments sub-panel */}
          {itemComments.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Comments ({itemComments.length})</p>
              {itemComments.map((c) => <CommentAdminRow key={c.id} comment={c} />)}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────
export default function FeedbackAdminPage() {
  const { accessProfile } = useAuth()
  const [feedback, setFeedback] = useState<Feedback[]>([])
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<FeedbackStatus | 'all'>('all')
  const [search, setSearch] = useState('')

  async function loadData() {
    setLoading(true)
    try {
      const [f, c] = await Promise.all([
        getAllFeedbackAdmin(),
        getAllCommentsAdmin('feedback'),
      ])
      setFeedback(f)
      setComments(c)
    } catch { toast.error('Failed to load feedback.') }
    finally { setLoading(false) }
  }

  useEffect(() => { void loadData() }, [])

  async function handleStatusChange(id: string, status: FeedbackStatus) {
    try {
      await updateFeedbackStatus(id, status, accessProfile.fullName || accessProfile.displayName)
      setFeedback((prev) => prev.map((f) => f.id === id ? { ...f, status, ...(status === 'hidden' ? { is_public: false } : {}) } : f))
      toast.success(`Feedback marked as ${status}.`)
    } catch (err) { toast.error(err instanceof Error ? err.message : 'Action failed.') }
  }

  async function handleRestore(id: string) {
    try {
      await restoreFeedback(id)
      setFeedback((prev) => prev.map((f) => f.id === id ? { ...f, status: 'resolved', is_public: true } : f))
      toast.success('Feedback is public again.')
    } catch { toast.error('Action failed.') }
  }

  async function handleTogglePublic(id: string, isPublic: boolean) {
    try {
      await setFeedbackPublic(id, isPublic)
      setFeedback((prev) => prev.map((f) => f.id === id ? { ...f, is_public: isPublic } : f))
      toast.success(isPublic ? 'Feedback is now public.' : 'Feedback is now private.')
    } catch { toast.error('Action failed.') }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this feedback permanently?')) return
    try {
      await deleteFeedback(id)
      setFeedback((prev) => prev.filter((f) => f.id !== id))
      toast.success('Feedback deleted.')
    } catch { toast.error('Delete failed.') }
  }

  const counts = useMemo(() => ({
    all: feedback.length,
    pending: feedback.filter((f) => f.status === 'pending').length,
    reviewed: feedback.filter((f) => f.status === 'reviewed').length,
    published: feedback.filter((f) => f.is_public && f.status !== 'hidden').length,
    hidden: feedback.filter((f) => f.status === 'hidden').length,
  }), [feedback])

  const filtered = useMemo(() => {
    let list = statusFilter === 'all' ? feedback : feedback.filter((f) => f.status === statusFilter)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter((f) => f.name.toLowerCase().includes(q) || f.feedback.toLowerCase().includes(q))
    }
    return list
  }, [feedback, statusFilter, search])

  const STATUS_TABS: { value: FeedbackStatus | 'all'; label: string }[] = [
    { value: 'all', label: `All (${counts.all})` },
    { value: 'pending', label: `Pending (${counts.pending})` },
    { value: 'reviewed', label: `Reviewed (${counts.reviewed})` },
    { value: 'resolved', label: `Resolved (${counts.resolved})` },
    { value: 'hidden', label: `Hidden (${counts.hidden})` },
  ]

  return (
    <div className="space-y-6">
      <Card
        title="Feedback Moderation"
        description="Public feedback is published immediately. Use hide or delete controls only when something should be removed from the website."
      >
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Total', value: counts.all, color: 'text-slate-700' },
            { label: 'Published', value: counts.published, color: 'text-emerald-700' },
            { label: 'Hidden', value: counts.hidden, color: 'text-slate-700' },
            { label: 'Public', value: counts.published, color: 'text-blue-700' },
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
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or content…" className="pl-9 rounded-full text-sm" />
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
          <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-16 rounded-2xl bg-slate-100 animate-pulse" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="flex items-center justify-center py-12 text-sm text-slate-500">
            {search ? 'No feedback matches your search.' : 'No feedback in this category.'}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((f) => (
              <FeedbackRow
                key={f.id}
                item={f}
                adminName={accessProfile.fullName || accessProfile.displayName}
                comments={comments}
                onStatusChange={handleStatusChange}
                onTogglePublic={handleTogglePublic}
                onRestore={handleRestore}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </Card>

      {comments.filter((c) => c.status !== 'hidden').length > 0 && (
        <Card title="Published Comments" description="Feedback comments are live immediately after posting.">
          <div className="space-y-3">
            {comments.filter((c) => c.status !== 'hidden').map((c) => <CommentAdminRow key={c.id} comment={c} />)}
          </div>
        </Card>
      )}
    </div>
  )
}
