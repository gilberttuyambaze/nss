import { Badge } from '@/components/ui/badge'
import { DisciplineCase } from '@/types/database'
import { ShieldAlert } from 'lucide-react'

const disciplineTone: Record<DisciplineCase['status'], string> = {
  warning: 'bg-amber-50 text-amber-800 border border-amber-200',
  monitoring: 'bg-blue-50 text-blue-700 border border-blue-200',
  resolved: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
}

export function DisciplinePreview({
  cases,
  emptyMessage,
}: {
  cases: DisciplineCase[]
  emptyMessage?: string
}) {
  if (cases.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-xs text-slate-500">
        {emptyMessage || 'No discipline or pastoral records are attached to this learner profile.'}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {cases.map((caseItem) => (
        <div key={caseItem.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-amber-500" />
                {caseItem.title}
              </h4>
              <p className="mt-1 text-xs text-slate-500">Learner: <span className="font-semibold text-slate-800">{caseItem.student_name}</span></p>
            </div>
            <Badge className={`text-xs font-semibold capitalize ${disciplineTone[caseItem.status]}`}>
              {caseItem.status}
            </Badge>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-600">{caseItem.summary}</p>
          {caseItem.staff_comment ? (
            <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 border border-slate-200">
              <span className="font-bold text-nss-navy">Staff Note:</span> {caseItem.staff_comment}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  )
}
