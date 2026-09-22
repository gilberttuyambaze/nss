import { useMemo, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { LearningResource, SchoolSubject } from '@/types/database'
import { Classroom } from '../types'
import { BookOpen, Calendar, ExternalLink } from 'lucide-react'

type ResourceDraft = {
  class_id: string
  subject_id?: string
  subject_name?: string
  teacher_user_id: string
  teacher_name: string
  type: LearningResource['type']
  title: string
  description: string
  attachment_url?: string
  due_date?: string
}

const resourceTone: Record<LearningResource['type'], string> = {
  assignment: 'bg-amber-50 text-amber-800 border border-amber-200',
  exercise: 'bg-blue-50 text-blue-700 border border-blue-200',
  holiday_package: 'bg-purple-50 text-purple-700 border border-purple-200',
  notes: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  material: 'bg-slate-100 text-slate-700 border border-slate-200',
}

const fieldClassName = 'rounded-xl border-slate-300 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:ring-blue-600'

export function LearningResourcesPanel({
  resources,
  classes,
  subjects,
  selectedClassId,
  teacherName,
  teacherUid,
  canManage,
  saving,
  onCreate,
}: {
  resources: LearningResource[]
  classes: Classroom[]
  subjects: SchoolSubject[]
  selectedClassId?: string
  teacherName: string
  teacherUid: string
  canManage: boolean
  saving?: boolean
  onCreate?: (resource: ResourceDraft) => Promise<void>
}) {
  const [draft, setDraft] = useState<ResourceDraft>({
    class_id: selectedClassId || classes[0]?.id || '',
    subject_id: '',
    subject_name: '',
    teacher_user_id: teacherUid,
    teacher_name: teacherName,
    type: 'assignment',
    title: '',
    description: '',
    attachment_url: '',
    due_date: '',
  })

  const filteredResources = useMemo(
    () => (selectedClassId ? resources.filter((item) => item.class_id === selectedClassId) : resources),
    [resources, selectedClassId]
  )

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!onCreate || !draft.class_id || !draft.title.trim() || !draft.description.trim()) return

    const selectedSubject = subjects.find((item) => item.id === draft.subject_id)
    await onCreate({
      ...draft,
      subject_name: selectedSubject?.name || draft.subject_name || 'General',
      subject_id: selectedSubject?.id || draft.subject_id || undefined,
      attachment_url: draft.attachment_url?.trim() || undefined,
      due_date: draft.due_date?.trim() || undefined,
    })

    setDraft((current) => ({
      ...current,
      title: '',
      description: '',
      attachment_url: '',
      due_date: '',
    }))
  }

  return (
    <div className="space-y-6">
      {canManage ? (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-blue-600" />
                Publish Learning Resource
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">Distribute coursework, lecture notes, exercises, and holiday packages.</p>
            </div>
            <Button type="submit" className="rounded-xl bg-nss-navy hover:bg-nss-blue text-white font-bold text-xs shadow-xs" disabled={saving}>
              {saving ? 'Publishing...' : 'Publish Resource'}
            </Button>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Select value={draft.class_id} onValueChange={(value) => setDraft((current) => ({ ...current, class_id: value }))}>
              <SelectTrigger className={fieldClassName}>
                <SelectValue placeholder="Choose Target Class" />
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
              value={draft.subject_id}
              onValueChange={(value) => {
                const subject = subjects.find((item) => item.id === value)
                setDraft((current) => ({
                  ...current,
                  subject_id: value,
                  subject_name: subject?.name || current.subject_name,
                }))
              }}
            >
              <SelectTrigger className={fieldClassName}>
                <SelectValue placeholder="Choose Subject" />
              </SelectTrigger>
              <SelectContent className="border-slate-200 bg-white text-slate-900">
                {subjects.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={draft.type}
              onValueChange={(value) => setDraft((current) => ({ ...current, type: value as LearningResource['type'] }))}
            >
              <SelectTrigger className={fieldClassName}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-slate-200 bg-white text-slate-900">
                <SelectItem value="assignment">Assignment</SelectItem>
                <SelectItem value="exercise">Exercise</SelectItem>
                <SelectItem value="holiday_package">Holiday Package</SelectItem>
                <SelectItem value="notes">Lesson Notes</SelectItem>
                <SelectItem value="material">Reference Material</SelectItem>
              </SelectContent>
            </Select>
            <Input
              value={draft.title}
              onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
              placeholder="Resource / Assignment Title"
              className={fieldClassName}
            />
            <Input
              value={draft.attachment_url}
              onChange={(event) => setDraft((current) => ({ ...current, attachment_url: event.target.value }))}
              placeholder="Cloud link / Attachment URL"
              className={fieldClassName}
            />
            <Input
              type="date"
              value={draft.due_date}
              onChange={(event) => setDraft((current) => ({ ...current, due_date: event.target.value }))}
              className={fieldClassName}
            />
            <div className="sm:col-span-2">
              <Textarea
                value={draft.description}
                onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))}
                placeholder="Detailed instructions, homework problems, reading references, or guidance..."
                className="min-h-[100px] rounded-xl border-slate-300 bg-white text-xs text-slate-900 placeholder:text-slate-400"
              />
            </div>
          </div>
        </form>
      ) : null}

      <div className="space-y-4">
        {filteredResources.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-xs text-slate-500">
            No learning resources published for this stream yet.
          </div>
        ) : null}
        {filteredResources.map((resource) => (
          <div key={resource.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-slate-300">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-base font-bold text-slate-900">{resource.title}</h4>
                  <Badge className={`text-xs capitalize ${resourceTone[resource.type]}`}>
                    {resource.type.replace('_', ' ')}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  <span className="font-semibold text-slate-800">{resource.subject_name || 'General'}</span> · Published by {resource.teacher_name}
                </p>
              </div>
              {resource.due_date ? (
                <Badge className="bg-amber-50 text-amber-800 border border-amber-200 text-xs flex items-center gap-1 font-semibold">
                  <Calendar className="h-3 w-3" />
                  Due {resource.due_date}
                </Badge>
              ) : null}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-700 whitespace-pre-line">{resource.description}</p>
            {resource.attachment_url ? (
              <div className="mt-3.5 pt-3 border-t border-slate-100">
                <a
                  href={resource.attachment_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                >
                  <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                  Open Coursework Attachment / External File
                </a>
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  )
}
