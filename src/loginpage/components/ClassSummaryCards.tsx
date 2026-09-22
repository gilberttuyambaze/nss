import { Users, GraduationCap, BookOpen, ShieldAlert } from 'lucide-react'
import { Classroom } from '../types'
import { ClassTeacherAssignment, DisciplineCase, LearningResource, StudentMark } from '@/types/database'

const iconMap = {
  classes: GraduationCap,
  teachers: Users,
  resources: BookOpen,
  discipline: ShieldAlert,
} as const

export function ClassSummaryCards({
  classes,
  assignments,
  resources,
  marks,
  disciplineCases,
}: {
  classes: Classroom[]
  assignments: ClassTeacherAssignment[]
  resources: LearningResource[]
  marks: StudentMark[]
  disciplineCases: DisciplineCase[]
}) {
  const items = [
    {
      key: 'classes',
      label: 'Active Classes',
      value: classes.length,
      note: `${new Set(classes.map((item) => item.department)).size} academic departments`,
    },
    {
      key: 'teachers',
      label: 'Faculty Assignments',
      value: assignments.length,
      note: `${new Set(assignments.map((item) => item.teacher_user_id)).size} teachers mapped to streams`,
    },
    {
      key: 'resources',
      label: 'Learning Materials',
      value: resources.length,
      note: `${marks.length} assessment marks registered`,
    },
    {
      key: 'discipline',
      label: 'Open Pastoral Cases',
      value: disciplineCases.filter((item) => item.status !== 'resolved').length,
      note: `${disciplineCases.length} student conduct records`,
    },
  ] as const

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = iconMap[item.key]
        return (
          <div key={item.key} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{item.label}</p>
                <p className="mt-2 font-mono text-3xl font-extrabold text-slate-900">{item.value}</p>
              </div>
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-blue-600">
                <Icon className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-600">{item.note}</p>
          </div>
        )
      })}
    </div>
  )
}
