import { useMemo, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { MarkComment, StudentMark } from '@/types/database'
import { Student } from '@/types/database'
import { Classroom } from '../types'
import { Award, MessageSquare, Send } from 'lucide-react'

type MarkDraft = {
  class_id: string
  student_id: string
  student_name: string
  subject_id: string
  subject_name: string
  teacher_user_id: string
  teacher_name: string
  score: number
  max_score: number
  term: string
  academic_year: string
  comment?: string
}

const fieldClassName = 'rounded-xl border-slate-300 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:ring-blue-600'

export function MarksCenter({
  marks,
  comments,
  students,
  classes,
  subjects,
  selectedClassId,
  teacherName,
  teacherUid,
  canManage,
  allowCommenting,
  saving,
  onSubmitMark,
  onAddComment,
  onOpenThread,
}: {
  marks: StudentMark[]
  comments: MarkComment[]
  students: Student[]
  classes: Classroom[]
  subjects: Array<{ id: string; name: string }>
  selectedClassId?: string
  teacherName: string
  teacherUid: string
  canManage: boolean
  allowCommenting?: boolean
  saving?: boolean
  onSubmitMark?: (mark: MarkDraft) => Promise<void>
  onAddComment?: (markId: string, message: string) => Promise<void>
  onOpenThread?: (subjectId: string) => void
}) {
  const [draft, setDraft] = useState<MarkDraft>({
    class_id: selectedClassId || classes[0]?.id || '',
    student_id: '',
    student_name: '',
    subject_id: subjects[0]?.id || '',
    subject_name: subjects[0]?.name || '',
    teacher_user_id: teacherUid,
    teacher_name: teacherName,
    score: 0,
    max_score: 100,
    term: 'Term 1',
    academic_year: '2026',
    comment: '',
  })
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({})

  const filteredMarks = useMemo(
    () => (selectedClassId ? marks.filter((item) => item.class_id === selectedClassId) : marks),
    [marks, selectedClassId]
  )

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!onSubmitMark || !draft.class_id || !draft.student_id || !draft.subject_id) return
    const student = students.find((item) => item.id === draft.student_id)
    const subject = subjects.find((item) => item.id === draft.subject_id)
    await onSubmitMark({
      ...draft,
      student_name: student ? `${student.first_name} ${student.last_name}` : draft.student_name,
      subject_name: subject?.name || draft.subject_name,
      comment: draft.comment?.trim() || undefined,
    })
    setDraft((current) => ({ ...current, score: 0, comment: '' }))
  }

  return (
    <div className="space-y-6">
      {canManage ? (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Award className="h-4 w-4 text-blue-600" />
                Record Student Assessment Mark
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">Enter marks by class, subject, and student. Existing scores update seamlessly.</p>
            </div>
            <Button type="submit" className="rounded-xl bg-nss-navy hover:bg-nss-blue text-white font-bold text-xs shadow-xs" disabled={saving}>
              {saving ? 'Saving...' : 'Record Mark'}
            </Button>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Select value={draft.class_id} onValueChange={(value) => setDraft((current) => ({ ...current, class_id: value }))}>
              <SelectTrigger className={fieldClassName}>
                <SelectValue placeholder="Select Class" />
              </SelectTrigger>
              <SelectContent className="border-slate-200 bg-white text-slate-900">
                {classes.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={draft.student_id}
              onValueChange={(value) => {
                const student = students.find((item) => item.id === value)
                setDraft((current) => ({
                  ...current,
                  student_id: value,
                  student_name: student ? `${student.first_name} ${student.last_name}` : current.student_name,
                }))
              }}
            >
              <SelectTrigger className={fieldClassName}>
                <SelectValue placeholder="Select Student" />
              </SelectTrigger>
              <SelectContent className="border-slate-200 bg-white text-slate-900">
                {students.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.first_name} {item.last_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={draft.subject_id}
              onValueChange={(value) => {
                const subject = subjects.find((item) => item.id === value)
                setDraft((current) => ({ ...current, subject_id: value, subject_name: subject?.name || current.subject_name }))
              }}
            >
              <SelectTrigger className={fieldClassName}>
                <SelectValue placeholder="Select Subject" />
              </SelectTrigger>
              <SelectContent className="border-slate-200 bg-white text-slate-900">
                {subjects.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input value={draft.term} onChange={(event) => setDraft((current) => ({ ...current, term: event.target.value }))} className={fieldClassName} placeholder="Term" />
            <Input
              type="number"
              min="0"
              max={draft.max_score || 100}
              value={draft.score}
              onChange={(event) => setDraft((current) => ({ ...current, score: Number(event.target.value) || 0 }))}
              className={fieldClassName}
              placeholder="Obtained Score"
            />
            <Input
              type="number"
              min="1"
              value={draft.max_score}
              onChange={(event) => setDraft((current) => ({ ...current, max_score: Number(event.target.value) || 100 }))}
              className={fieldClassName}
              placeholder="Max Score"
            />
            <Input
              value={draft.academic_year}
              onChange={(event) => setDraft((current) => ({ ...current, academic_year: event.target.value }))}
              className={fieldClassName}
              placeholder="Academic Year"
            />
            <Textarea
              value={draft.comment}
              onChange={(event) => setDraft((current) => ({ ...current, comment: event.target.value }))}
              className="rounded-xl border-slate-300 bg-white text-xs text-slate-900 placeholder:text-slate-400 xl:col-span-4 min-h-[44px]"
              placeholder="Teacher appraisal / feedback note"
            />
          </div>
        </form>
      ) : null}

      <div className="space-y-4">
        {filteredMarks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-xs text-slate-500">
            No assessment marks recorded for this selection yet.
          </div>
        ) : null}
        {filteredMarks.map((mark) => {
          const markComments = comments.filter((item) => item.mark_id === mark.id)
          const percentage = Math.round((mark.score / Math.max(mark.max_score, 1)) * 100)
          return (
            <div key={mark.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-slate-300">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-base font-bold text-slate-900">{mark.subject_name}</h4>
                    <Badge
                      className={`text-xs font-semibold ${
                        percentage >= 70
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : percentage >= 50
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {percentage}%
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    <span className="font-semibold text-slate-800">{mark.student_name}</span> · Teacher: {mark.teacher_name} · {mark.term} ({mark.academic_year})
                  </p>
                </div>
                {onOpenThread ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="rounded-xl border-slate-300 bg-white text-slate-700 hover:border-blue-400 hover:bg-slate-50 hover:text-slate-900 text-xs font-medium"
                    onClick={() => onOpenThread(mark.subject_id)}
                  >
                    <MessageSquare className="mr-1.5 h-3.5 w-3.5 text-blue-600" />
                    Teacher Thread
                  </Button>
                ) : null}
              </div>

              <div className="mt-3 flex items-baseline gap-1 font-mono">
                <span className="text-3xl font-extrabold text-slate-900">{mark.score}</span>
                <span className="text-sm font-medium text-slate-500">/ {mark.max_score}</span>
              </div>

              {mark.comment ? (
                <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 border border-slate-200">
                  <span className="font-bold text-nss-navy">Teacher Appraisal:</span> {mark.comment}
                </div>
              ) : null}

              {markComments.length > 0 ? (
                <div className="mt-3 space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs text-slate-700">
                  {markComments.map((item) => (
                    <div key={item.id}>
                      <span className="font-bold text-slate-900">{item.student_name}:</span> {item.message}
                    </div>
                  ))}
                </div>
              ) : null}

              {allowCommenting && onAddComment ? (
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <Textarea
                    value={commentDrafts[mark.id] || ''}
                    onChange={(event) => setCommentDrafts((current) => ({ ...current, [mark.id]: event.target.value }))}
                    placeholder="Respond to this mark or post a student reflection..."
                    className="min-h-[40px] rounded-xl border-slate-300 bg-white text-xs text-slate-900 placeholder:text-slate-400"
                  />
                  <Button
                    type="button"
                    size="sm"
                    className="rounded-xl bg-nss-navy hover:bg-nss-blue text-white text-xs font-semibold shrink-0"
                    onClick={async () => {
                      const message = commentDrafts[mark.id]?.trim()
                      if (!message) return
                      await onAddComment(mark.id, message)
                      setCommentDrafts((current) => ({ ...current, [mark.id]: '' }))
                    }}
                  >
                    <Send className="mr-1 h-3 w-3" />
                    Submit Comment
                  </Button>
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}
