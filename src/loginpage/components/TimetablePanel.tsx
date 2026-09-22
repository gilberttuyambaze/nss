import { Badge } from '@/components/ui/badge'
import { TimetableEntry } from '@/types/database'
import { Calendar, Clock, BookOpen, User } from 'lucide-react'

type TimetablePanelProps = {
  entries: TimetableEntry[]
  title: string
  description: string
  emptyMessage: string
  groupBy?: 'day' | 'teacher'
}

const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export function TimetablePanel({
  entries,
  title,
  description,
  emptyMessage,
  groupBy = 'day',
}: TimetablePanelProps) {
  const groups = [...entries]
    .sort((left, right) => {
      if (groupBy === 'day') {
        const dayDifference = dayOrder.indexOf(left.day) - dayOrder.indexOf(right.day)
        if (dayDifference !== 0) return dayDifference
      } else {
        const teacherDifference = left.teacher_name.localeCompare(right.teacher_name)
        if (teacherDifference !== 0) return teacherDifference
      }
      return left.period_number - right.period_number
    })
    .reduce<Record<string, TimetableEntry[]>>((accumulator, entry) => {
      const key = groupBy === 'day' ? entry.day : entry.teacher_name
      accumulator[key] = [...(accumulator[key] || []), entry]
      return accumulator
    }, {})

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Clock className="h-4 w-4 text-blue-600" />
            {title}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">{description}</p>
        </div>
      </div>

      {!entries.length ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center text-xs text-slate-500">
          {emptyMessage}
        </div>
      ) : null}

      <div className="space-y-4">
        {Object.entries(groups).map(([group, groupEntries]) => (
          <div key={group} className="rounded-2xl md:rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-blue-600" />
                {group}
              </h4>
              <Badge className="bg-blue-50 text-blue-700 border border-blue-200 text-xs">
                {groupEntries.length} Scheduled Periods
              </Badge>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {groupEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition-all hover:bg-white hover:border-blue-300 hover:shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-lg bg-blue-100/80 px-2 py-0.5 font-mono text-[11px] font-bold text-blue-700">
                      Period {entry.period_number}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">{entry.class_name}</span>
                  </div>
                  <p className="mt-2 text-sm font-bold text-slate-900 truncate">{entry.subject_name}</p>
                  <p className="mt-1 flex items-center text-xs text-slate-500">
                    <User className="mr-1.5 h-3 w-3 text-slate-400 shrink-0" />
                    <span className="truncate">{entry.teacher_name}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
