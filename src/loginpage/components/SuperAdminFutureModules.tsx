import { AreaChart, BarChart3, ShieldAlert, Upload } from 'lucide-react'
import { Card } from './Card'

const futureModules = [
  {
    title: 'Marks and Performance Trends',
    detail: 'Ready for longitudinal line charts tracking student performance by term and subject streams.',
    icon: AreaChart,
    needs: 'Connected to `marks` collection',
  },
  {
    title: 'Fee Collection Analytics',
    detail: 'Monthly fee schedules, bursar collections, and development fund telemetry.',
    icon: BarChart3,
    needs: 'Connected to `finance` ledger',
  },
  {
    title: 'Student Conduct Analytics',
    detail: 'Resolution rates, pastoral monitoring, and attendance trends across all grades.',
    icon: ShieldAlert,
    needs: 'Connected to `discipline_cases`',
  },
  {
    title: 'Teacher Delivery Telemetry',
    detail: 'Lesson plan submission rates, grading turnaround metrics, and timetable coverage.',
    icon: Upload,
    needs: 'Connected to `activity_logs`',
  },
]

export function SuperAdminFutureModules() {
  return (
    <Card title="Operational Roadmap Modules" description="Analytical frameworks and expansion extensions for continuous school management.">
      <div className="grid gap-4 sm:grid-cols-2">
        {futureModules.map((module) => {
          const Icon = module.icon
          return (
            <div key={module.title} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 shadow-xs hover:border-slate-300 hover:bg-white transition-all">
              <div className="flex items-start gap-3.5">
                <div className="rounded-xl bg-blue-50 border border-blue-100 p-3 text-blue-600">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900">{module.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{module.detail}</p>
                  <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-amber-600">{module.needs}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
